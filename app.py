import uuid
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import os
import json
import re
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from flask import Flask, render_template, request, jsonify


# Initialize Flask
app = Flask(__name__)
limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    storage_uri="memory://"
)

# Homepage
@app.get("/")
def home():
    return render_template("index.html")


# Health check
@app.get("/health")
def health():
    return {"status": "ok"}


# Customer repair request endpoint
@app.route("/api/repair-request", methods=["POST"])
@limiter.limit("3 per hour")
def submit_repair_request():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Invalid request."
        }), 400

    # Collect customer information
    fields = {
        "name": str(data.get("name") or "").strip(),
        "phone": str(data.get("phone") or "").strip(),
        "email": str(data.get("email") or "").strip(),
        "equipment": str(data.get("equipment") or "").strip(),
        "model": str(data.get("model") or "").strip(),
        "problem": str(data.get("problem") or "").strip()
    }

    # Maximum allowed field lengths
    limits = {
        "name": 100,
        "phone": 30,
        "email": 150,
        "equipment": 100,
        "model": 150,
        "problem": 2000
    }

    # Required fields
    required = [
        "name",
        "phone",
        "email",
        "equipment",
        "problem"
    ]

    # Validate required fields
    if any(not fields[key] for key in required):
        return jsonify({
            "success": False,
            "message": "Please complete all required fields."
        }), 400

    # Validate field lengths
    if any(
        len(value) > limits[key]
        for key, value in fields.items()
    ):
        return jsonify({
            "success": False,
            "message": "One or more fields are too long."
        }), 400

    # Validate email format
    if not re.fullmatch(
        r"[^@\s]+@[^@\s]+\.[^@\s]+",
        fields["email"]
    ):
        return jsonify({
            "success": False,
            "message": "Please enter a valid email address."
        }), 400     # Verify Cloudflare Turnstile before sending email
    turnstile_secret = os.environ.get("TURNSTILE_SECRET_KEY")
    turnstile_token = str(data.get("turnstileToken") or "")

    if not turnstile_secret:
        return jsonify({
            "success": False,
            "message": "Security verification is not configured."
        }), 503

    if not turnstile_token or len(turnstile_token) > 2048:
        return jsonify({
            "success": False,
            "message": "Please complete the security verification."
        }), 400

    verification_payload = {
        "secret": turnstile_secret,
        "response": turnstile_token
    }

    verification_request = Request(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        data=json.dumps(verification_payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urlopen(verification_request, timeout=10) as response:
            verification_result = json.load(response)

    except (HTTPError, URLError, TimeoutError, ValueError):
        app.logger.exception("Turnstile verification failed")
        return jsonify({
            "success": False,
            "message": "Security verification is unavailable. Please retry."
        }), 503

    if not verification_result.get("success"):
        return jsonify({
            "success": False,
            "message": "Security verification failed. Please try again."
        }), 400

    if verification_result.get("hostname") != "tyssmallenginerepair.com":
        return jsonify({
            "success": False,
            "message": "Security verification was rejected."
        }), 400

    # Get secure environment variables from Render
    api_key = os.environ.get("RESEND_API_KEY")
    sender = os.environ.get("RESEND_FROM_EMAIL")

    if not api_key or not sender:
            return jsonify({
        "success": True,
        "request_id": request_id,
        "message": (
            "Your repair request was submitted successfully! "
            f"Your reference number is {request_id}. "
            "Please save this number."
        )
    }), 200

    # Create repair request email
    request_id = uuid.uuid4().hex[:10].upper()
    body = "\n".join([
        "NEW REPAIR REQUEST",
        "",
        f"Repair Request Number: {request_id}",
        f"Customer: {fields['name']}",
        f"Phone: {fields['phone']}",
        f"Email: {fields['email']}",
        f"Equipment: {fields['equipment']}",
        f"Brand/Model: {fields['model']}",
        "",
        "Problem Description:",
        fields["problem"]
    ])

    # Email information
    payload = {
        "from": sender,
        "to": ["johnsonnorris602@gmail.com"],
        "subject": "New Repair Request - Ty's Small Engine Repair",
        "text": body,
        "reply_to": fields["email"]
    }

    # Prepare Resend API request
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

    # Send repair request email
    try:
        with urlopen(email_request, timeout=10) as response:
            if response.status not in (200, 201, 202):
                raise RuntimeError(
                    "Email service rejected the request."
                )

    except (HTTPError, URLError, RuntimeError, TimeoutError):
        app.logger.exception(
            "Repair request delivery failed"
        )

        return jsonify({
            "success": False,
            "message": (
                "We couldn't send your request. "
                "Please call (910) 660-9720."
            )
        }), 502

    # Successful submission
        return jsonify({
        "success": True,
        "request_id": request_id,
        "message": (
            "Your repair request was submitted successfully! "
            f"Your reference number is {request_id}. "
            "Please save this number."
        )
    }), 200

@app.errorhandler(429)
def rate_limit_exceeded(error):
    return jsonify({
        "success": False,
        "message": (
            "Too many repair requests. "
            "Please wait before submitting another request, "
            "or call (910) 660-9720."
        )
    }), 429
# Run locally
if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 10000))
    )
