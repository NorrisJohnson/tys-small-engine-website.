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
        "RESEND_API_
