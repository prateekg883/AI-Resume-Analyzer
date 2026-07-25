"""
Analysis Routes
POST /api/analyze          - Run full AI analysis on an uploaded resume
GET  /api/results/<id>     - Get analysis results by ID
POST /api/job-match        - Match resume against job roles
GET  /api/suggestions/<id> - Get improvement suggestions for an analysis
"""

import os
from datetime import datetime
from flask import Blueprint, request
from utils.response_utils import success_response, error_response
from utils.file_utils import extract_text
from models.analysis_model import get_analysis_by_id, update_analysis
from services.parser_service import parse_sections, extract_contact_info, extract_name
from services.skill_service import extract_skills, get_skills_by_category
from services.ats_service import calculate_ats_score
from services.keyword_service import find_missing_keywords, get_resume_keywords
from services.suggestion_service import generate_suggestions
from services.job_match_service import match_job_roles
from services.roadmap_service import generate_career_roadmap

analysis_bp = Blueprint("analysis", __name__)


@analysis_bp.route("/analyze", methods=["POST"])
def analyze_resume():
    """
    Run full AI analysis on a previously uploaded resume.
    Body: { "analysis_id": str, "job_description": str (optional) }
    """
    data = request.get_json()
    if not data or "analysis_id" not in data:
        return error_response("'analysis_id' is required.", 400)

    analysis_id = data["analysis_id"]
    job_description = data.get("job_description", "")

    # Fetch the analysis record
    analysis = get_analysis_by_id(analysis_id)
    if not analysis:
        return error_response("Analysis not found.", 404)

    if analysis["status"] == "completed":
        return success_response(
            data=_format_analysis_response(analysis),
            message="Analysis already completed.",
        )

    # Mark as processing
    update_analysis(analysis_id, {"status": "processing"})

    file_path = analysis.get("file_path", "")
    if not file_path or not os.path.exists(file_path):
        update_analysis(analysis_id, {"status": "failed"})
        return error_response("Resume file not found. Please re-upload.", 404)

    try:
        # ── Step 1: Extract text ──────────────────────────────────────────────
        resume_text = extract_text(file_path)

        # ── Step 2: Parse sections ────────────────────────────────────────────
        sections = parse_sections(resume_text)
        contact_info = extract_contact_info(resume_text)
        candidate_name = extract_name(resume_text)

        # ── Step 3: Extract skills ────────────────────────────────────────────
        detected_skills = extract_skills(resume_text)
        skills_by_category = get_skills_by_category(detected_skills)

        # ── Step 4: ATS Score ─────────────────────────────────────────────────
        ats_result = calculate_ats_score(resume_text, sections, detected_skills)

        # ── Step 5: Keyword Analysis ──────────────────────────────────────────
        keyword_result = find_missing_keywords(resume_text, job_description)
        resume_keywords = get_resume_keywords(resume_text)

        # ── Step 6: Suggestions ───────────────────────────────────────────────
        suggestions = generate_suggestions(resume_text, sections, detected_skills, ats_result)

        # ── Step 7: Job Role Matching ─────────────────────────────────────────
        job_roles = match_job_roles(detected_skills, resume_text)

        # ── Step 8: Career Roadmap ────────────────────────────────────────────
        career_roadmap = generate_career_roadmap(detected_skills, job_roles)

        # ── Save results ──────────────────────────────────────────────────────
        update_data = {
            "status": "completed",
            "resume_text": resume_text[:8000],
            "sections": {k: v[:2000] for k, v in sections.items()},
            "candidate_name": candidate_name,
            "contact_info": contact_info,
            "ats_score": ats_result["total_score"],
            "ats_result": ats_result,
            "skills_detected": detected_skills,
            "skills_by_category": skills_by_category,
            "resume_keywords": resume_keywords,
            "keyword_analysis": keyword_result,
            "missing_keywords": keyword_result.get("missing_keywords", []),
            "suggestions": suggestions,
            "job_roles": job_roles,
            "career_roadmap": career_roadmap,
            "job_description": job_description[:1000] if job_description else "",
        }
        update_analysis(analysis_id, update_data)

        # Fetch updated record
        updated_analysis = get_analysis_by_id(analysis_id)
        return success_response(
            data=_format_analysis_response(updated_analysis),
            message="Analysis completed successfully.",
        )

    except Exception as e:
        update_analysis(analysis_id, {"status": "failed"})
        return error_response(f"Analysis failed: {str(e)}", 500)


@analysis_bp.route("/results/<analysis_id>", methods=["GET"])
def get_results(analysis_id: str):
    """Retrieve analysis results by ID."""
    analysis = get_analysis_by_id(analysis_id)
    if not analysis:
        return error_response("Analysis not found.", 404)

    return success_response(data=_format_analysis_response(analysis))


@analysis_bp.route("/job-match", methods=["POST"])
def job_match():
    """
    Match skills against job roles.
    Body: { "analysis_id": str } OR { "skills": list[str] }
    """
    data = request.get_json()
    if not data:
        return error_response("Request body required.", 400)

    if "analysis_id" in data:
        analysis = get_analysis_by_id(data["analysis_id"])
        if not analysis:
            return error_response("Analysis not found.", 404)
        detected_skills = analysis.get("skills_detected", [])
        resume_text = analysis.get("resume_text", "")
    elif "skills" in data:
        # Allow direct skill list input
        detected_skills = [{"skill": s, "category": "General"} for s in data["skills"]]
        resume_text = ""
    else:
        return error_response("Provide 'analysis_id' or 'skills'.", 400)

    job_roles = match_job_roles(detected_skills, resume_text)
    return success_response(data={"job_roles": job_roles})


@analysis_bp.route("/suggestions/<analysis_id>", methods=["GET"])
def get_suggestions(analysis_id: str):
    """Get improvement suggestions for a completed analysis."""
    analysis = get_analysis_by_id(analysis_id)
    if not analysis:
        return error_response("Analysis not found.", 404)

    if analysis.get("status") != "completed":
        return error_response("Analysis is not yet completed.", 400)

    suggestions = analysis.get("suggestions", [])
    return success_response(
        data={
            "suggestions": suggestions,
            "total": len(suggestions),
            "analysis_id": analysis_id,
        }
    )


def _to_isoformat(value) -> str:
    """Return an ISO-format string whether value is a datetime object or already a string."""
    if not value:
        return ""
    if isinstance(value, datetime):
        return value.isoformat()
    return str(value)  # already a string from JSON storage


def _format_analysis_response(analysis: dict) -> dict:
    """Format an analysis document for API response."""
    return {
        "id": analysis.get("_id", ""),
        "status": analysis.get("status", ""),
        "filename": analysis.get("filename", ""),
        "candidate_name": analysis.get("candidate_name", ""),
        "contact_info": analysis.get("contact_info", {}),
        "ats_score": analysis.get("ats_score"),
        "ats_result": analysis.get("ats_result", {}),
        "skills_detected": analysis.get("skills_detected", []),
        "skills_by_category": analysis.get("skills_by_category", {}),
        "resume_keywords": analysis.get("resume_keywords", []),
        "keyword_analysis": analysis.get("keyword_analysis", {}),
        "missing_keywords": analysis.get("missing_keywords", []),
        "suggestions": analysis.get("suggestions", []),
        "job_roles": analysis.get("job_roles", []),
        "career_roadmap": analysis.get("career_roadmap", {}),
        "sections": analysis.get("sections", {}),
        "resume_text": analysis.get("resume_text", ""),
        "created_at": _to_isoformat(analysis.get("created_at")),
    }
