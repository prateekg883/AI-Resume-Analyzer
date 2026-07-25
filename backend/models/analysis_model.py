"""
Analysis model — CRUD operations for the analyses collection.
Works with the JSON file-based db (no MongoDB/ObjectId needed).
"""

from datetime import datetime
from models.db import get_collection


def _now_iso() -> str:
    """Return current UTC time as an ISO string (consistent storage format)."""
    return datetime.utcnow().isoformat()


def create_analysis(user_id: str, filename: str, file_path: str) -> dict:
    analyses = get_collection("analyses")
    now = _now_iso()
    doc = {
        "user_id": user_id,
        "filename": filename,
        "file_path": file_path,
        "status": "pending",
        "created_at": now,
        "updated_at": now,
        "ats_score": None,
        "skills_detected": [],
        "missing_keywords": [],
        "suggestions": [],
        "job_roles": [],
        "resume_text": "",
        "sections": {},
    }
    result = analyses.insert_one(doc)
    doc["_id"] = result.inserted_id
    return doc


def update_analysis(analysis_id: str, update_data: dict) -> None:
    analyses = get_collection("analyses")
    update_data["updated_at"] = _now_iso()
    analyses.update_one({"_id": analysis_id}, {"$set": update_data})


def get_analysis_by_id(analysis_id: str) -> dict | None:
    analyses = get_collection("analyses")
    return analyses.find_one({"_id": analysis_id})


def get_analyses_by_user(user_id: str) -> list:
    analyses = get_collection("analyses")
    cursor = analyses.find({"user_id": user_id}).sort("created_at", -1)
    return list(cursor)
