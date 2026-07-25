"""
Resume Upload Routes
POST /api/upload  - Upload a resume file (PDF or DOCX)
GET  /api/history - Get user's analysis history (protected)
"""

import os
from flask import Blueprint, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from utils.file_utils import allowed_file, save_uploaded_file, extract_text
from utils.response_utils import success_response, error_response
from models.analysis_model import create_analysis, get_analyses_by_user
from models.user_model import add_analysis_to_history

resume_bp = Blueprint("resume", __name__)

# Allowed MIME types — extra security layer on top of extension check
ALLOWED_MIMETYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    # Some browsers send these for .docx
    "application/zip",
    "application/octet-stream",
}


@resume_bp.route("/upload", methods=["POST"])
def upload_resume():
    """
    Upload a resume file.
    Accepts multipart/form-data with a 'resume' file field.
    Optionally associates with a user account via JWT.
    """
    if "resume" not in request.files:
        return error_response("No file provided. Use the field name 'resume'.", 400)

    file = request.files["resume"]

    if not file or file.filename == "":
        return error_response("No file selected.", 400)

    # Extension check
    if not allowed_file(file.filename):
        return error_response(
            "Invalid file type. Only PDF and DOCX files are supported.", 400
        )

    # Optional: MIME type check (best-effort — browsers differ)
    content_type = file.content_type or ""
    if content_type and not any(ct in content_type for ct in ALLOWED_MIMETYPES):
        # Allow through if content_type is empty (some upload clients omit it)
        if content_type not in ("", "application/octet-stream"):
            return error_response(
                "Invalid file type. Only PDF and DOCX files are supported.", 400
            )

    # Optional JWT auth — link upload to user if logged in
    user_id = None
    try:
        verify_jwt_in_request(optional=True)
        user_id = get_jwt_identity()
    except Exception:
        pass

    # Optional: get job description from form
    job_description = request.form.get("job_description", "")

    upload_folder = current_app.config["UPLOAD_FOLDER"]

    try:
        unique_name, file_path = save_uploaded_file(file, upload_folder)
    except Exception as e:
        return error_response(f"Failed to save file: {str(e)}", 500)

    # Validate file is readable and contains extractable text
    try:
        resume_text = extract_text(file_path)
        if not resume_text.strip():
            os.remove(file_path)
            return error_response(
                "Could not extract text from this file. "
                "Ensure it is not a scanned image-only PDF.", 422
            )
    except ValueError as e:
        if os.path.exists(file_path):
            os.remove(file_path)
            return error_response(str(e), 422)
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        return error_response(f"File processing failed: {str(e)}", 500)

    # Create analysis record
    from models.analysis_model import update_analysis, get_analysis_by_id
    analysis = create_analysis(
        user_id=user_id or "anonymous",
        filename=file.filename,
        file_path=file_path,
    )
    analysis_id = str(analysis["_id"])

    # Link to user history if authenticated
    if user_id:
        add_analysis_to_history(user_id, analysis_id)

    # --- PERFORM ANALYSIS INLINE ---
    try:
        from services.parser_service import parse_sections, extract_contact_info, extract_name
        from services.skill_service import extract_skills, get_skills_by_category
        from services.ats_service import calculate_ats_score
        from services.keyword_service import find_missing_keywords, get_resume_keywords
        from services.suggestion_service import generate_suggestions
        from services.job_match_service import match_job_roles
        from services.roadmap_service import generate_career_roadmap
        from routes.analysis_routes import _format_analysis_response

        # Parse sections
        sections = parse_sections(resume_text)
        contact_info = extract_contact_info(resume_text)
        candidate_name = extract_name(resume_text)

        # Extract skills
        detected_skills = extract_skills(resume_text)
        skills_by_category = get_skills_by_category(detected_skills)

        # ATS Score
        ats_result = calculate_ats_score(resume_text, sections, detected_skills)

        # Keyword Analysis
        keyword_result = find_missing_keywords(resume_text, job_description)
        resume_keywords = get_resume_keywords(resume_text)

        # Suggestions
        suggestions = generate_suggestions(resume_text, sections, detected_skills, ats_result)

        # Job Role Matching
        job_roles = match_job_roles(detected_skills, resume_text)

        # Career Roadmap
        career_roadmap = generate_career_roadmap(detected_skills, job_roles)

        # Save results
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
        
        # We optionally clean up the file here since it's processed and we're on Vercel
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
        except:
            pass

        return success_response(
            data=_format_analysis_response(updated_analysis),
            message="Resume analyzed successfully.",
            status_code=201,
        )

    except Exception as e:
        update_analysis(analysis_id, {"status": "failed"})
        return error_response(f"Analysis failed: {str(e)}", 500)


@resume_bp.route("/history", methods=["GET"])
@jwt_required()
def get_history():
    """Return the authenticated user's analysis history (summary only)."""
    user_id = get_jwt_identity()
    analyses = get_analyses_by_user(user_id)

    history = [
        {
            "id": a["_id"],
            "filename": a.get("filename", ""),
            "status": a.get("status", ""),
            "ats_score": a.get("ats_score"),
            "created_at": str(a.get("created_at", "")),
        }
        for a in analyses
    ]

    return success_response(data={"history": history, "total": len(history)})
