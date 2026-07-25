"""
Standardized API response helpers.
All endpoints should use these helpers for consistent response shapes.
"""

from flask import jsonify


def success_response(data: dict = None, message: str = "Success", status_code: int = 200):
    """Return a standardized success JSON response."""
    payload = {"success": True, "message": message}
    if data is not None:
        payload["data"] = data
    return jsonify(payload), status_code


def error_response(message: str = "An error occurred", status_code: int = 400, errors: list = None):
    """Return a standardized error JSON response."""
    payload = {"success": False, "message": message}
    if errors:
        payload["errors"] = errors
    return jsonify(payload), status_code
