"""
Job Role Matching Service
Uses TF-IDF + Cosine Similarity to match resume skills against job role requirements.
Returns ranked list of best-fit job roles.
"""

import os
import csv
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# ─── Load Job Roles Dataset ───────────────────────────────────────────────────
DATASET_PATH = os.path.join(
    os.path.dirname(__file__), "..", "..", "dataset", "job_roles.csv"
)

_job_roles: list[dict] = []


def _load_job_roles():
    """Load job roles from CSV into memory."""
    global _job_roles
    if _job_roles:
        return

    try:
        with open(DATASET_PATH, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                _job_roles.append({
                    "role": row["job_role"].strip(),
                    "required_skills": [s.strip() for s in row["required_skills"].split(",")],
                    "description": row["description"].strip(),
                    "skills_text": row["required_skills"].replace(",", " ").lower(),
                })
    except FileNotFoundError:
        # Fallback minimal roles
        _job_roles = [
            {"role": "Python Developer", "required_skills": ["Python", "Flask", "Django"],
             "description": "Python backend development", "skills_text": "python flask django"},
            {"role": "Frontend Developer", "required_skills": ["React", "JavaScript", "CSS"],
             "description": "Frontend web development", "skills_text": "react javascript css html"},
            {"role": "Data Scientist", "required_skills": ["Python", "Machine Learning", "SQL"],
             "description": "Data analysis and ML", "skills_text": "python machine learning sql pandas"},
        ]


_load_job_roles()


def match_job_roles(detected_skills: list[dict], resume_text: str = "") -> list[dict]:
    """
    Match resume skills against job roles using cosine similarity.

    Args:
        detected_skills: List of {"skill": str, "category": str} dicts
        resume_text: Full resume text for additional context

    Returns:
        List of matched roles sorted by match percentage (descending)
    """
    if not _job_roles:
        return []

    # Build a skills string from detected skills
    skills_text = " ".join([s["skill"].lower() for s in detected_skills])
    if resume_text:
        # Combine skills with resume text for better matching
        combined_text = skills_text + " " + resume_text.lower()[:500]
    else:
        combined_text = skills_text

    if not combined_text.strip():
        return []

    # Build corpus: [resume_skills, role1_skills, role2_skills, ...]
    corpus = [combined_text] + [role["skills_text"] for role in _job_roles]

    vectorizer = TfidfVectorizer()
    try:
        tfidf_matrix = vectorizer.fit_transform(corpus)
    except ValueError:
        return []

    # Compute similarity between resume (index 0) and each role
    similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:])
    similarity_scores = similarities[0]

    # Build results
    results = []
    for i, role in enumerate(_job_roles):
        score = float(similarity_scores[i])
        match_pct = round(score * 100, 1)

        # Calculate matched vs missing skills
        detected_skill_names = {s["skill"].lower() for s in detected_skills}
        matched = [s for s in role["required_skills"] if s.lower() in detected_skill_names]
        missing = [s for s in role["required_skills"] if s.lower() not in detected_skill_names]

        results.append({
            "role": role["role"],
            "match_percentage": match_pct,
            "description": role["description"],
            "required_skills": role["required_skills"],
            "matched_skills": matched,
            "missing_skills": missing[:5],  # Top 5 missing
            "fit_level": _get_fit_level(match_pct),
        })

    # Sort by match percentage descending, return top 8
    results.sort(key=lambda x: x["match_percentage"], reverse=True)
    return results[:8]


def _get_fit_level(match_pct: float) -> str:
    """Convert match percentage to a human-readable fit level."""
    if match_pct >= 70:
        return "Excellent Fit"
    elif match_pct >= 50:
        return "Good Fit"
    elif match_pct >= 30:
        return "Moderate Fit"
    else:
        return "Low Fit"
