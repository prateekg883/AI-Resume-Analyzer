"""
User model — CRUD operations for the users collection.
Works with the JSON file-based db (no MongoDB/ObjectId needed).
"""

from datetime import datetime
from models.db import get_collection


def _now_iso() -> str:
    return datetime.utcnow().isoformat()


def create_user(name: str, email: str, hashed_password: str) -> dict:
    users = get_collection("users")
    user = {
        "name": name,
        "email": email,
        "password": hashed_password,
        "created_at": _now_iso(),
        "analysis_history": [],
    }
    result = users.insert_one(user)
    user["_id"] = result.inserted_id
    return user


def find_user_by_email(email: str) -> dict | None:
    users = get_collection("users")
    return users.find_one({"email": email})


def find_user_by_id(user_id: str) -> dict | None:
    users = get_collection("users")
    return users.find_one({"_id": user_id})


def add_analysis_to_history(user_id: str, analysis_id: str) -> None:
    users = get_collection("users")
    users.update_one({"_id": user_id}, {"$push": {"analysis_history": analysis_id}})
