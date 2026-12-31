import os
import re
import json
import uuid
import logging

from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from flask import Flask, render_template, request, jsonify
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address


# ============================================================
# TY'S SMALL ENGINE REPAIR
# Website Backend
# ============================================================

app = Flask(__name__)

logging.basicConfig(level=logging.INFO)

app.logger.setLevel(logging.INFO)


# ============================================================
# RATE LIMITING
# ============================================================

limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    storage_uri=os.environ.get(
        "RATELIMIT_STORAGE_URI",
        "memory://"
    )
)


# ============================================================
# WEBSITE ROUTES
# ============================================================

@app.get("/")
def home():
    return render_template("index.html")


@app.get("/health")
def health():
    return jsonify({
        "status": "ok"
    })


@app.route("/privacy")
def privacy_policy():
    return render_template("privacy.html")


@app.route("/sitemap.xml")
def sitemap():
    return app.send_static_file("sitemap.xml")


# ============================================================
# ERROR HANDLERS
# ============================================================

@app.errorhandler(429)
def too_many_requests(error):

    return jsonify({
        "success": False,
        "message": (
            "Too many requests. "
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


# ============================================================
# CLOUDFLARE TURNSTILE VERIFICATION
# ============================================================

def verify_turnstile(token):

    secret = os.environ.get(
        "TURNSTILE_SECRET_KEY"
    )

    if not secret:
        return False, (
            "Security verification is not configured."
        )

    if (
        not isinstance(token, str)
        or not token
        or len(token) > 2048
    ):
        return False, (
            "Please complete the security verification."
        )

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
            "Security verification is temporarily unavailable."
        )

    allowed_hostnames = (
        "tyssmallenginerepair.com",
        "www.tyssmallenginerepair.com"
    )

    if (
        not verification.get("success")
        or verification.get("hostname")
        not in allowed_hostnames
    ):

        return False, (
            "Security verification failed. Please retry."
        )

    return True, "Verification successful."


# ============================================================
# RESEND EMAIL SERVICE
# ============================================================

def send_email(subject, body, reply_to=None):

    api_key = os.environ.get(
        "RESEND_API_KEY"
    )

    sender = os.environ.get(
        "RESEND_FROM_EMAIL"
    )

    if not api_key or not sender:

        app.logger.error(
            "Resend email configuration missing"
        )

        return False, None

    payload = {
        "from": sender,
        "to": [
            "johnsonnorris602@gmail.com"
        ],
        "subject": subject,
        "text": body
    }

    if reply_to:
        payload["reply_to"] = reply_to

    email_request = Request(
        "https://api.resend.com/emails",
        data=json.dumps(
            payload
        ).encode("utf-8"),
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

            if response.status not in (
                200,
                201,
                202
            ):
                raise RuntimeError(
                    "Email service rejected the request."
                )

            email_result = json.load(response)

            email_id = email_result.get("id")

            if not email_id:
                app.logger.warning(
                    "Resend accepted request without email ID"
                )

            return True, email_id

    except (
        HTTPError,
        URLError,
        TimeoutError,
        RuntimeError,
        ValueError
    ):

        app.logger.exception(
            "Resend email request failed"
        )

        return False, None


# ============================================================
# CUSTOMER REPAIR REQUEST
# ============================================================

@app.post("/api/repair-request")
@limiter.limit("3 per hour")
def submit_repair_request():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "success": False,
            "message": (
                "Invalid request format. "
                "Please refresh the page."
            )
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
                "message": (
                    "One or more fields are too long."
                )
            }), 400

        fields[key] = value

    required = [
        "name",
        "phone",
        "email",
        "equipment",
        "problem"
    ]

    if any(
        not fields[key]
        for key in required
    ):

        return jsonify({
            "success": False,
            "message": (
                "Please complete all required fields."
            )
        }), 400

    if not re.fullmatch(
        r"[^@\s]+@[^@\s]+\.[^@\s]+",
        fields["email"]
    ):

        return jsonify({
            "success": False,
            "message": (
                "Please enter a valid email address."
            )
        }), 400

    # Verify Cloudflare Turnstile

    verified, message = verify_turnstile(
        data.get("turnstileToken", "")
    )

    if not verified:

        return jsonify({
            "success": False,
            "message": message
        }), 400

    # Create repair reference number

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

    # Send repair request notification

    success, email_id = send_email(
        subject=f"Repair Request {request_id}",
        body=body,
        reply_to=fields["email"]
    )

    if not success:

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
            f"Your reference number is {request_id}. "
            "Please save this number."
        )
    }), 200


# ============================================================
# CUSTOMER REVIEW SUBMISSION
# ============================================================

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
            "message": (
                "Invalid review information."
            )
        }), 400

    name = name.strip()
    rating = rating.strip()
    equipment = equipment.strip()
    review = review.strip()

    # Validate review fields

    if (
        not name
        or not review
        or len(name) > 100
        or len(equipment) > 100
        or len(review) > 2000
        or rating not in (
            "1",
            "2",
            "3",
            "4",
            "5"
        )
    ):

        return jsonify({
            "success": False,
            "message": (
                "Please complete the review correctly."
            )
        }), 400

    # Verify Cloudflare Turnstile

    verified, message = verify_turnstile(
        token
    )

    if not verified:

        return jsonify({
            "success": False,
            "message": message
        }), 400

    # Generate review reference

    review_id = uuid.uuid4().hex[:12].upper()

    # Prepare review email

    body = "\n".join([
        "TY'S SMALL ENGINE REPAIR",
        "NEW CUSTOMER REVIEW",
        "AWAITING APPROVAL",
        "",
        f"Review Reference: {review_id}",
        "",
        f"Customer: {name}",
        f"Rating: {rating}/5",
        f"Equipment: {equipment or 'Not specified'}",
        "",
        "Customer Review:",
        review,
        "",
        "IMPORTANT:",
        "This review has NOT been published.",
        "Review it before adding it to the website."
    ])

    # Send review notification

    success, email_id = send_email(
        subject=(
            f"Customer Review Pending Approval {review_id}"
        ),
        body=body
    )

    if not success:

        app.logger.error(
            "Customer review notification failed: "
            "review_id=%s",
            review_id
        )

        return jsonify({
            "success": False,
            "message": (
                "Your review could not be submitted. "
                "Please try again later."
            )
        }), 502

    # Record email tracking information

    app.logger.info(
        "Customer review notification accepted: "
        "review_id=%s resend_email_id=%s",
        review_id,
        email_id
    )

    return jsonify({
        "success": True,
        "review_id": review_id,
        "message": (
            "Thank you! Your review was received "
            "and is awaiting approval."
        )
    }), 200


# ============================================================
# START WEBSITE
# ============================================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=int(
            os.environ.get(
                "PORT",
                10000
            )
        )
    )
