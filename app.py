import os
import re
import json
import uuid
import logging
import psycopg

from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from flask import Flask, render_template, request, jsonify
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address


# ==================================================
# TY'S SMALL ENGINE REPAIR
# WEBSITE BACKEND
# ==================================================

app = Flask(__name__)

logging.basicConfig(level=logging.INFO)

limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    storage_uri=os.environ.get(
        "RATELIMIT_STORAGE_URI",
        "memory://"
    )
)

OWNER_EMAIL = "johnsonnorris602@gmail.com"

ALLOWED_HOSTNAMES = (
    "tyssmallenginerepair.com",
    "www.tyssmallenginerepair.com"
)


# ==================================================
# WEBSITE PAGES
# ==================================================

@app.get("/")
def home():
    return render_template("index.html")


@app.get("/health")
def health():
    return jsonify({
        "status": "ok"
    })


@app.get("/privacy")
def privacy():
    return render_template("privacy.html")


@app.get("/sitemap.xml")
def sitemap():
    return app.send_static_file("sitemap.xml")


# ==================================================
# ERROR HANDLING
# ==================================================

@app.errorhandler(429)
def too_many_requests(error):

    return jsonify({
        "success": False,
        "message": (
            "Too many submissions. "
            "Please wait before trying again."
        )
    }), 429


@app.errorhandler(500)
def server_error(error):

    app.logger.error(
        "Server error: %s",
        error
    )

    return jsonify({
        "success": False,
        "message": (
            "A server error occurred. "
            "Please try again later."
        )
    }), 500


# ==================================================
# CLOUDFLARE SPAM PROTECTION
# ==================================================

def verify_turnstile(token):

    secret = os.environ.get(
        "TURNSTILE_SECRET_KEY"
    )

    if not secret:
        return False, (
            "Security verification is not configured."
        ), 503

    if (
        not isinstance(token, str)
        or not token
        or len(token) > 2048
    ):
        return False, (
            "Please complete the security verification."
        ), 400

    verification_request = Request(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        data=json.dumps({
            "secret": secret,
            "response": token
        }).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "User-Agent": "TysSmallEngineRepair/1.0"
        },
        method="POST"
    )

    try:

        with urlopen(
            verification_request,
            timeout=10
        ) as response:

            verification = json.load(response)

    except (
        HTTPError,
        URLError,
        TimeoutError,
        ValueError
    ):

        app.logger.exception(
            "Turnstile verification unavailable"
        )

        return False, (
            "Security verification unavailable. "
            "Please try again."
        ), 503

    if (
        not verification.get("success")
        or verification.get("hostname")
        not in ALLOWED_HOSTNAMES
    ):

        return False, (
            "Security verification failed. "
            "Please try again."
        ), 400

    return True, "Verified", 200


# ==================================================
# RESEND EMAIL SERVICE
# ==================================================

def send_email(subject, body, reply_to=None):

    api_key = os.environ.get("RESEND_API_KEY")
    sender = os.environ.get("RESEND_FROM_EMAIL")

    if not api_key or not sender:

        app.logger.error(
            "Resend email configuration missing"
        )

        return None

    payload = {
        "from": sender,
        "to": [OWNER_EMAIL],
        "subject": subject,
        "text": body
    }

    if reply_to:
        payload["reply_to"] = reply_to

    email_request = Request(
        "https://api.resend.com/emails",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "TysSmallEngineRepair/1.0"
        },
        method="POST"
    )

    try:

        with urlopen(
            email_request,
            timeout=15
        ) as response:

            if response.status not in (200, 201, 202):
                raise RuntimeError(
                    "Email service rejected the request."
                )

            email_result = json.load(response)

            email_id = email_result.get("id")

            if not email_id:
                app.logger.warning(
                    "Resend did not return an email ID"
                )

            return email_id

    except (
        HTTPError,
        URLError,
        TimeoutError,
        RuntimeError,
        ValueError
    ):

        app.logger.exception(
            "Resend email delivery request failed"
        )

        return None


# ==================================================
# CUSTOMER REPAIR REQUEST
# ==================================================

@app.post("/api/repair-request")
@limiter.limit("3 per hour")
def submit_repair_request():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "success": False,
            "message": "Invalid request format."
        }), 400

    limits = {
        "name": 100,
        "phone": 30,
        "email": 150,
        "equipment": 100,
        "model": 150,
        "problem": 2000
    }

    fields = {}

    for key, maximum in limits.items():

        value = data.get(key, "")

        if not isinstance(value, str):

            return jsonify({
                "success": False,
                "message": "Invalid form information."
            }), 400

        value = value.strip()

        if len(value) > maximum:

            return jsonify({
                "success": False,
                "message": "One or more fields are too long."
            }), 400

        fields[key] = value

    required = [
        "name",
        "phone",
        "email",
        "equipment",
        "problem"
    ]

    if any(not fields[key] for key in required):

        return jsonify({
            "success": False,
            "message": "Please complete all required fields."
        }), 400

    if not re.fullmatch(
        r"[^@\s]+@[^@\s]+\.[^@\s]+",
        fields["email"]
    ):

        return jsonify({
            "success": False,
            "message": "Please enter a valid email address."
        }), 400

    verified, message, status_code = verify_turnstile(
        data.get("turnstileToken", "")
    )

    if not verified:

        return jsonify({
            "success": False,
            "message": message
        }), status_code

    request_id = uuid.uuid4().hex[:12].upper()

    body = "\n".join([
        "TY'S SMALL ENGINE REPAIR",
        "NEW CUSTOMER REPAIR REQUEST",
        "",
        f"Reference Number: {request_id}",
        "",
        f"Customer: {fields['name']}",
        f"Phone: {fields['phone']}",
        f"Email: {fields['email']}",
        f"Equipment: {fields['equipment']}",
        f"Brand and Model: {fields['model']}",
        "",
        "Problem Description:",
        fields["problem"]
    ])

    email_id = send_email(
        subject=f"Repair Request {request_id}",
        body=body,
        reply_to=fields["email"]
    )

    if not email_id:

        return jsonify({
            "success": False,
            "message": (
                "We couldn't send your request. "
                "Please call (910) 660-9720."
            )
        }), 502

    app.logger.info(
        "Repair request accepted: "
        "request_id=%s resend_email_id=%s",
        request_id,
        email_id
    )

    return jsonify({
        "success": True,
        "request_id": request_id,
        "message": (
            "Your repair request was submitted successfully! "
            f"Your reference number is {request_id}."
        )
    }), 200


# ==================================================
# CUSTOMER REVIEW SUBMISSION
# ==================================================

@app.post("/api/customer-review")
@limiter.limit("3 per hour")
def submit_customer_review():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "success": False,
            "message": "Invalid review submission."
        }), 400

    name = data.get("name", "")
    rating = data.get("rating", "")
    equipment = data.get("equipment", "")
    review = data.get("review", "")
    token = data.get("turnstileToken", "")

    values = [
        name,
        rating,
        equipment,
        review,
        token
    ]

    if not all(
        isinstance(value, str)
        for value in values
    ):

        return jsonify({
            "success": False,
            "message": "Invalid review information."
        }), 400

    name = name.strip()
    rating = rating.strip()
    equipment = equipment.strip()
    review = review.strip()

    if (
        not name
        or not review
        or len(name) > 100
        or len(equipment) > 100
        or len(review) > 2000
        or rating not in ("1", "2", "3", "4", "5")
    ):

        return jsonify({
            "success": False,
            "message": "Please complete the review correctly."
        }), 400

    verified, message, status_code = verify_turnstile(
        token
    )

    if not verified:

        return jsonify({
            "success": False,
            "message": message
        }), status_code

    review_id = uuid.uuid4().hex[:12].upper()

      # Save verified customer review to PostgreSQL
    try:
        initialize_reviews_database()

        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    INSERT INTO customer_reviews
                    (review_id, name, rating, equipment, review)
                    VALUES (%s, %s, %s, %s, %s)
                    """,
                    (
                        review_id,
                        name,
                        int(rating),
                        equipment,
                        review
                    )
                )

        app.logger.info(
            "Customer review saved: %s",
            review_id
        )

    except Exception:
        app.logger.exception(
            "Failed to save customer review"
        )

        return jsonify({
            "success": False,
            "message": (
                "Unable to save your review. "
                "Please try again later."
            )
        }), 500

    return jsonify({
        "success": True,
        "review_id": review_id,
        "message": (
            "Thank you! Your review "
            "was submitted successfully."
        )
    }), 200
    # ==========================================
# CUSTOMER REVIEWS DATABASE
# ==========================================

def get_db_connection():
    database_url = os.environ.get("DATABASE_URL")

    if not database_url:
        raise RuntimeError("DATABASE_URL is not configured")

    return psycopg.connect(database_url)


def initialize_reviews_database():
    with get_db_connection() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS customer_reviews (
                    id SERIAL PRIMARY KEY,
                    review_id VARCHAR(20) UNIQUE NOT NULL,
                    name VARCHAR(100) NOT NULL,
                    rating INTEGER NOT NULL
                        CHECK (rating BETWEEN 1 AND 5),
                    equipment VARCHAR(100),
                    review TEXT NOT NULL,
                    created_at TIMESTAMPTZ
                        DEFAULT CURRENT_TIMESTAMP
                )
            """) 

# ==================================================
# ==========================================
# PUBLIC CUSTOMER REVIEWS
# ==========================================

@app.get("/api/customer-reviews")
@limiter.limit("30 per minute")
def get_customer_reviews():
    try:
        initialize_reviews_database()

        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("""
                    SELECT
                        name,
                        rating,
                        equipment,
                        review,
                        created_at
                    FROM customer_reviews
                    ORDER BY created_at DESC, id DESC
                    LIMIT 50
                """)

                rows = cursor.fetchall()

        reviews = []

        for row in rows:
            reviews.append({
                "name": row[0],
                "rating": row[1],
                "equipment": row[2],
                "review": row[3],
                "date": row[4].date().isoformat()
            })

        return jsonify({
            "success": True,
            "reviews": reviews
        }), 200

    except Exception:
        app.logger.exception(
            "Unable to load customer reviews"
        )

        return jsonify({
            "success": False,
            "message": "Unable to load reviews."
        }), 500
# START WEBSITE
# ==================================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 10000))
    )

