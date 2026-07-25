"""
Authentication Routes
POST /api/auth/register  - Create a new user account
POST /api/auth/login     - Login and receive JWT token
GET  /api/auth/me        - Get current user profile (protected)
"""

import re
from flask import Blueprint, request
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from services.auth_service import register_user, authenticate_user
from models.user_model import find_user_by_id
from utils.response_utils import success_response, error_response

auth_bp = Blueprint("auth", __name__)

# Basic email regex
_EMAIL_RE = re.compile(r"^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$")


def _validate_registration(name: str, email: str, password: str) -> str | None:
    """Return an error message string, or None if valid."""
    if not name or len(name.strip()) < 2:
        return "Name must be at least 2 characters."
    if len(name) > 100:
        return "Name must be 100 characters or fewer."
    if not email:
        return "Email is required."
    if not _EMAIL_RE.match(email):
        return "Please enter a valid email address."
    if len(email) > 254:
        return "Email address is too long."
    if not password:
        return "Password is required."
    if len(password) < 6:
        return "Password must be at least 6 characters."
    if len(password) > 128:
        return "Password must be 128 characters or fewer."
    return None


@auth_bp.route("/register", methods=["POST"])
def register():
    """Register a new user account."""
    data = request.get_json(silent=True)
    if not data:
        return error_response("Request body must be JSON.", 400)

    name     = str(data.get("name", "")).strip()
    email    = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    err = _validate_registration(name, email, password)
    if err:
        return error_response(err, 400)

    user, err = register_user(name, email, password)
    if err:
        return error_response(err, 409)

    token = create_access_token(identity=str(user["_id"]))
    return success_response(
        data={
            "token": token,
            "user": {
                "id": str(user["_id"]),
                "name": user["name"],
                "email": user["email"],
            },
        },
        message="Account created successfully.",
        status_code=201,
    )


@auth_bp.route("/login", methods=["POST"])
def login():
    """Authenticate user and return JWT token."""
    data = request.get_json(silent=True)
    if not data:
        return error_response("Request body must be JSON.", 400)

    email    = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not email or not password:
        return error_response("Email and password are required.", 400)

    if not _EMAIL_RE.match(email):
        return error_response("Invalid email or password.", 401)

    user, err = authenticate_user(email, password)
    if err:
        return error_response(err, 401)

    token = create_access_token(identity=str(user["_id"]))
    return success_response(
        data={
            "token": token,
            "user": {
                "id": str(user["_id"]),
                "name": user["name"],
                "email": user["email"],
            },
        },
        message="Login successful.",
    )


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():
    """Return the currently authenticated user's profile."""
    user_id = get_jwt_identity()
    user = find_user_by_id(user_id)
    if not user:
        return error_response("User not found.", 404)

    return success_response(
        data={
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "analysis_count": len(user.get("analysis_history", [])),
        }
    )
