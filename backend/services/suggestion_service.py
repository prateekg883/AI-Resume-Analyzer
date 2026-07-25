"""
Resume Suggestion Service
Generates actionable improvement suggestions based on resume analysis results.
"""

import re


def generate_suggestions(
    text: str,
    sections: dict,
    detected_skills: list,
    ats_result: dict,
) -> list[dict]:
    """
    Generate a prioritized list of improvement suggestions.
    Adapts advice based on whether the profile is a fresher or experienced.
    """
    suggestions = []
    priority = 1
    profile_type = ats_result.get("profile_type", "experienced")
    is_fresher = profile_type == "fresher"

    # ─── Section Completeness ─────────────────────────────────────────────────
    if is_fresher:
        # For freshers, experience is optional — check for projects and certifications instead
        required_sections = ["skills", "education", "projects"]
    else:
        required_sections = ["skills", "experience", "education", "projects"]

    for section in required_sections:
        if section not in sections or not sections[section].strip():
            suggestions.append({
                "type": "warning",
                "category": "Structure",
                "message": f"Add a '{section.capitalize()}' section — ATS systems look for clearly labeled sections.",
                "priority": priority,
            })
            priority += 1

    # ─── Quantified Achievements ──────────────────────────────────────────────
    experience_text = sections.get("experience", "")
    numbers_found = len(re.findall(r"\d+%?", experience_text or text))
    if is_fresher:
        # For freshers, check quantification in projects
        projects_text = sections.get("projects", "")
        proj_numbers = len(re.findall(r"\d+", projects_text))
        if proj_numbers < 2:
            suggestions.append({
                "type": "info",
                "category": "Projects",
                "message": "Add numbers to your project descriptions (e.g., 'Managed 500+ book records', 'Reduced query time by 30%').",
                "priority": priority,
            })
            priority += 1
    else:
        if numbers_found < 3:
            suggestions.append({
                "type": "warning",
                "category": "Experience",
                "message": "Add measurable achievements with numbers (e.g., 'Improved performance by 40%', 'Managed a team of 5').",
                "priority": priority,
            })
            priority += 1

    # ─── Skills Count ─────────────────────────────────────────────────────────
    skill_count = len(detected_skills)
    min_skills = 6 if is_fresher else 10
    if skill_count < min_skills:
        suggestions.append({
            "type": "warning",
            "category": "Skills",
            "message": f"Only {skill_count} skills detected. Add more relevant technical skills like frameworks, tools, or cloud platforms.",
            "priority": priority,
        })
        priority += 1
    elif skill_count >= (10 if is_fresher else 15):
        suggestions.append({
            "type": "success",
            "category": "Skills",
            "message": f"Great! {skill_count} skills detected. Your skills section is comprehensive.",
            "priority": priority,
        })
        priority += 1

    # ─── Resume Length ────────────────────────────────────────────────────────
    word_count = len(text.split())
    if word_count < 300:
        suggestions.append({
            "type": "warning",
            "category": "Content",
            "message": f"Resume is too short ({word_count} words). Aim for 400-700 words for a strong resume.",
            "priority": priority,
        })
        priority += 1
    elif word_count > 1500:
        suggestions.append({
            "type": "info",
            "category": "Content",
            "message": f"Resume is quite long ({word_count} words). Consider condensing to 1-2 pages for better readability.",
            "priority": priority,
        })
        priority += 1

    # ─── Contact Information ──────────────────────────────────────────────────
    if not re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", text):
        suggestions.append({
            "type": "warning",
            "category": "Contact",
            "message": "No email address detected. Always include your professional email.",
            "priority": priority,
        })
        priority += 1

    # LinkedIn — accept both the word "LinkedIn" and actual URLs
    has_linkedin = re.search(r"linkedin(?:\.com)?", text, re.IGNORECASE)
    if not has_linkedin:
        suggestions.append({
            "type": "info",
            "category": "Contact",
            "message": "Add your LinkedIn profile URL to increase credibility and visibility.",
            "priority": priority,
        })
        priority += 1

    # GitHub — accept both the word "Github/GitHub" and actual URLs
    has_github = re.search(r"github(?:\.com)?", text, re.IGNORECASE)
    if not has_github:
        suggestions.append({
            "type": "info",
            "category": "Contact",
            "message": "Add your GitHub profile to showcase your code and projects.",
            "priority": priority,
        })
        priority += 1

    # ─── Action Verbs ─────────────────────────────────────────────────────────
    strong_verbs = ["developed", "built", "designed", "implemented", "led", "managed",
                    "created", "optimized", "deployed", "architected", "engineered"]
    text_lower = text.lower()
    verbs_found = [v for v in strong_verbs if v in text_lower]
    if len(verbs_found) < 3:
        suggestions.append({
            "type": "info",
            "category": "Language",
            "message": "Use strong action verbs like 'Developed', 'Implemented', 'Optimized' to describe your work.",
            "priority": priority,
        })
        priority += 1

    # ─── Projects Section ─────────────────────────────────────────────────────
    projects_text = sections.get("projects", "")
    if projects_text and len(projects_text.split()) < 50:
        suggestions.append({
            "type": "info",
            "category": "Projects",
            "message": "Expand your project descriptions. Include tech stack, your role, and the impact/outcome.",
            "priority": priority,
        })
        priority += 1

    # ─── ATS Score Based ──────────────────────────────────────────────────────
    total_score = ats_result.get("total_score", 0)
    if total_score < 50:
        suggestions.append({
            "type": "warning",
            "category": "ATS",
            "message": "Your ATS score is low. Use standard section headings and avoid tables, graphics, or columns.",
            "priority": priority,
        })
        priority += 1

    # ─── Summary Section ──────────────────────────────────────────────────────
    if "summary" not in sections:
        suggestions.append({
            "type": "info",
            "category": "Structure",
            "message": "Add a professional summary at the top — a 2-3 sentence overview of your experience and goals.",
            "priority": priority,
        })
        priority += 1

    # ─── Fresher-specific tips ─────────────────────────────────────────────────
    if is_fresher:
        if not re.search(r"\b(?:internship|intern)\b", text, re.IGNORECASE):
            suggestions.append({
                "type": "info",
                "category": "Experience",
                "message": "Consider adding internships, freelance work, or open-source contributions to strengthen your profile.",
                "priority": priority,
            })
            priority += 1
        if not re.search(r"\b(?:leetcode|hackerrank|codeforces|codechef|github\.com)\b", text, re.IGNORECASE):
            suggestions.append({
                "type": "info",
                "category": "Extras",
                "message": "Add links to your coding profiles (LeetCode, HackerRank) or GitHub to showcase your work.",
                "priority": priority,
            })
            priority += 1

    # Sort by priority
    suggestions.sort(key=lambda x: x["priority"])
    return suggestions
