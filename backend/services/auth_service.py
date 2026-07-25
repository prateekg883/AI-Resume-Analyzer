"""
Authentication Service
Handles password hashing, verification, and user management.
"""

import bcrypt
from models.user_model import create_user, find_user_by_email


def hash_password(plain_password: str) -> str:
    """Hash a plain-text password using bcrypt."""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(plain_password.encode("utf-8"), salt)
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain-text password against a bcrypt hash."""
    return bcrypt.checkpw(
        plain_password.encode("utf-8"),
        hashed_password.encode("utf-8"),
    )


def register_user(name: str, email: str, password: str) -> tuple[dict | None, str | None]:
    """
    Register a new user.
    Returns (user_dict, error_message).
    """
    # Check if email already exists
    existing = find_user_by_email(email)
    if existing:
        return None, "An account with this email already exists."

    # Validate password strength
    if len(password) < 6:
        return None, "Password must be at least 6 characters long."

    hashed = hash_password(password)
    user = create_user(name, email, hashed)
    return user, None


def authenticate_user(email: str, password: str) -> tuple[dict | None, str | None]:
    """
    Authenticate a user by email and password.
    Returns (user_dict, error_message).
    """
    user = find_user_by_email(email)
    if not user:
        return None, "Invalid email or password."

    if not verify_password(password, user["password"]):
        return None, "Invalid email or password."

    return user, None
