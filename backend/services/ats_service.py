"""
ATS Score Generator — Production Grade
Mirrors how real ATS checkers (Enhancv, Jobscan, Resume Worded) work:

  CONTENT (40 pts)
    - ATS Parse Rate:       checks if all key sections are parseable          (10 pts)
    - Quantifying Impact:   numbers, metrics, percentages in bullet points    (10 pts)
    - Action Verbs:         strong verbs at start of bullet points            (10 pts)
    - Keyword Density:      relevant keywords present                         (10 pts)

  SECTIONS (30 pts)
    - Required sections present and non-empty                                 (20 pts)
    - Section quality / word count                                            (10 pts)

  SKILLS (20 pts)
    - Number and variety of skills detected                                   (20 pts)

  FORMATTING (10 pts)
    - Contact info complete                                                   (4 pts)
    - Resume length appropriate                                               (3 pts)
    - Professional links (LinkedIn, GitHub)                                   (3 pts)

Total: 100 pts
"""

import re

# ─── Strong action verbs ──────────────────────────────────────────────────────
ACTION_VERBS = [
    "achieved","improved","developed","managed","led","created","designed",
    "implemented","built","optimized","reduced","increased","delivered",
    "collaborated","analyzed","maintained","deployed","automated","integrated",
    "engineered","launched","streamlined","accelerated","enhanced","coordinated",
    "mentored","executed","resolved","migrated","refactored","scaled","performed",
    "applied","generated","tracked","established","spearheaded","drove","directed",
    "oversaw","supervised","trained","facilitated","initiated","introduced",
    "transformed","revamped","restructured","consolidated","negotiated","secured",
    "awarded","recognized","published","presented","contributed","volunteered",
    "researched","investigated","evaluated","assessed","diagnosed","troubleshot",
    "debugged","tested","validated","verified","documented","architected",
    "prototyped","shipped","released","maintained","supported","upgraded",
    "configured","installed","administered","monitored","automated","scheduled",
    "processed","handled","coordinated","organized","planned","prioritized",
    "communicated","presented","reported","wrote","edited","reviewed","approved",
    "created","produced","developed","designed","built","coded","programmed",
    "implemented","integrated","connected","linked","mapped","modeled","simulated",
    "calculated","computed","solved","fixed","patched","updated","modified",
    "customized","extended","enhanced","improved","optimized","tuned","profiled",
    "styled","formatted","structured","organized","categorized","classified",
]

# ─── Quantification patterns ──────────────────────────────────────────────────
QUANT_PATTERNS = [
    r"\d+\s*%",                                          # 40%
    r"\$\s*[\d,]+(?:\.\d+)?[kmb]?",                     # $500K, $1.2M
    r"\d+[kmb]\+?\b",                                    # 10k, 5M
    r"\d+\+?\s*(?:users?|clients?|customers?|people|members?|students?)",
    r"\d+\+?\s*(?:projects?|applications?|systems?|features?|modules?)",
    r"\d+\+?\s*(?:problems?|questions?|challenges?|issues?|bugs?|tickets?)",
    r"\d+\+?\s*(?:hours?|days?|weeks?|months?|years?)",
    r"(?:increased?|reduced?|improved?|decreased?|grew?|saved?|cut)\s+(?:by\s+)?\d+",
    r"(?:top|rank(?:ed)?|position(?:ed)?)\s+\d+",
    r"(?:cgpa|gpa|grade)\s*:?\s*[\d.]+",
    r"\d+\s*/\s*\d+",                                    # 8.9/10, 95/100
    r"\d+\s*(?:th|st|nd|rd)\s*(?:rank|position|place)",
    r"(?:first|second|third|1st|2nd|3rd)\s*(?:rank|position|place|prize|award)",
    r"\d+\+\s*(?:dsa|problems?|questions?|challenges?)",  # 100+ DSA problems
    r"(?:80|82|90|95|96|97|98|99|100)\s*%",              # percentage scores
    r"\d{1,3}\.\d\s*(?:cgpa|gpa)",                       # 8.9 CGPA
]

# ─── Fresher detection signals ────────────────────────────────────────────────
FRESHER_SIGNALS = [
    r"\b(?:b\.?tech|b\.?e|b\.?sc|bca|mca|bachelor|undergraduate|student)\b",
    r"\b(?:entry.?level|fresher|looking\s+for|seeking\s+(?:internship|opportunity))\b",
    r"\b(?:cgpa|gpa)\b",
    r"20\d\d\s*[-–]\s*20(?:2[5-9]|3\d)",   # graduation year in future
    r"\b(?:class\s+(?:x|xi|xii|10|11|12)|cbse|icse|ssc|hsc|board)\b",
    r"\b(?:first\s+year|second\s+year|third\s+year|final\s+year|semester)\b",
]

EXPERIENCE_SIGNALS = [
    r"\b(?:software\s+engineer|senior|junior|lead|principal|staff|architect)\b",
    r"\b(?:company|corp|inc|ltd|llc|pvt|technologies|solutions|systems|services)\b",
    r"\d{4}\s*[-–]\s*(?:present|current|now|till\s+date)",
    r"\b(?:full.?time|part.?time|contract|freelance|remote)\b",
    r"\b(?:promoted|managed\s+(?:a\s+)?team|reported\s+to|direct\s+reports?)\b",
]


def _detect_profile(text: str, sections: dict) -> str:
    """Detect 'fresher' or 'experienced'."""
    tl = text.lower()
    fresher_score = sum(1 for p in FRESHER_SIGNALS if re.search(p, tl))
    exp_score = sum(1 for p in EXPERIENCE_SIGNALS if re.search(p, tl))
    exp_section = sections.get("experience", "")
    if len(exp_section.split()) > 40:
        exp_score += 3
    return "experienced" if exp_score >= 3 else "fresher"


def calculate_ats_score(text: str, sections: dict, detected_skills: list) -> dict:
    """
    Main entry point. Returns full ATS analysis dict.
    """
    profile = _detect_profile(text, sections)
    tl = text.lower()

    # ── CONTENT (40 pts) ──────────────────────────────────────────────────────
    content = {}

    # 1. ATS Parse Rate (10 pts) — can we find all key sections?
    if profile == "fresher":
        key_sections = ["education", "skills", "projects"]
        optional_sections = ["summary", "certifications"]
    else:
        key_sections = ["experience", "education", "skills"]
        optional_sections = ["summary", "projects", "certifications"]

    found_key = sum(1 for s in key_sections if s in sections and sections[s].strip())
    found_opt = sum(1 for s in optional_sections if s in sections and sections[s].strip())
    parse_rate_score = (found_key / len(key_sections)) * 8.0 + min(found_opt * 1.0, 2.0)
    parse_rate_pct = round((found_key / len(key_sections)) * 100)

    content["ats_parse_rate"] = {
        "score": round(min(parse_rate_score, 10), 1),
        "max": 10,
        "detail": f"{parse_rate_pct}% of key sections parsed",
        "status": "good" if parse_rate_pct >= 80 else "warning",
    }

    # 2. Quantifying Impact (10 pts) — numbers and metrics
    quant_hits = []
    for p in QUANT_PATTERNS:
        matches = re.findall(p, text, re.IGNORECASE)
        quant_hits.extend(matches)
    quant_count = len(quant_hits)
    # Scale: 0=0, 2=40%, 4=65%, 6=80%, 8+=100%
    quant_score = _piecewise(quant_count, [(0,0),(1,0.25),(3,0.55),(5,0.75),(7,0.90),(9,1.0)], 10)

    content["quantifying_impact"] = {
        "score": round(quant_score, 1),
        "max": 10,
        "detail": f"{quant_count} quantified achievements found",
        "status": "good" if quant_count >= 3 else "warning",
    }

    # 3. Action Verbs (10 pts) — strong verbs in bullet points
    verb_hits = set()
    for verb in ACTION_VERBS:
        if re.search(r"(?:^|[\n•\-*])\s*" + verb, tl, re.MULTILINE):
            verb_hits.add(verb)
    # Also count verbs anywhere in text (less strict)
    verb_anywhere = sum(1 for v in ACTION_VERBS if re.search(r"\b" + v + r"\b", tl))
    verb_count = max(len(verb_hits), min(verb_anywhere, 15))
    verb_score = _piecewise(verb_count, [(0,0),(2,0.30),(5,0.60),(8,0.80),(12,0.95),(15,1.0)], 10)

    content["action_verbs"] = {
        "score": round(verb_score, 1),
        "max": 10,
        "detail": f"{verb_count} action verbs detected",
        "status": "good" if verb_count >= 5 else "warning",
    }

    # 4. Keyword Density (10 pts) — domain keywords
    domain_keywords = _get_domain_keywords(detected_skills)
    kw_hits = sum(1 for kw in domain_keywords if re.search(r"\b" + re.escape(kw) + r"\b", tl))
    kw_score = _piecewise(kw_hits, [(0,0),(3,0.35),(7,0.60),(12,0.80),(18,0.95),(25,1.0)], 10)

    content["keyword_density"] = {
        "score": round(kw_score, 1),
        "max": 10,
        "detail": f"{kw_hits} relevant keywords found",
        "status": "good" if kw_hits >= 8 else "warning",
    }

    content_total = sum(v["score"] for v in content.values())

    # ── SECTIONS (30 pts) ─────────────────────────────────────────────────────
    sections_score_data = {}

    if profile == "fresher":
        section_weights = {
            "education": 8, "skills": 6, "projects": 8,
            "summary": 4, "certifications": 4,
        }
    else:
        section_weights = {
            "experience": 10, "education": 5, "skills": 6,
            "summary": 4, "projects": 3, "certifications": 2,
        }

    for sec, weight in section_weights.items():
        sec_text = sections.get(sec, "")
        if not sec_text:
            # Try fallback detection
            sec_text = _fallback_section(sec, text)

        if sec_text:
            wc = len(sec_text.split())
            quality = _piecewise(wc, [(0,0.5),(10,0.65),(30,0.80),(60,0.92),(100,1.0)], weight)
        else:
            quality = 0.0

        sections_score_data[sec] = {
            "score": round(quality, 1),
            "max": weight,
            "detail": f"Present ({len(sec_text.split())} words)" if sec_text else "Missing",
            "status": "good" if sec_text else "missing",
        }

    sections_total = sum(v["score"] for v in sections_score_data.values())

    # ── SKILLS (20 pts) ───────────────────────────────────────────────────────
    skill_count = len(detected_skills)
    categories = len(set(s["category"] for s in detected_skills))

    if profile == "fresher":
        skill_score = _piecewise(skill_count, [(0,0),(3,0.35),(6,0.60),(9,0.78),(12,0.90),(15,1.0)], 20)
    else:
        skill_score = _piecewise(skill_count, [(0,0),(5,0.35),(10,0.60),(15,0.78),(20,0.90),(25,1.0)], 20)

    # Bonus for skill variety (multiple categories)
    if categories >= 3:
        skill_score = min(skill_score + 1.5, 20)

    skills_data = {
        "score": round(skill_score, 1),
        "max": 20,
        "detail": f"{skill_count} skills across {categories} categories",
        "status": "good" if skill_count >= (8 if profile == "fresher" else 12) else "warning",
    }

    # ── FORMATTING (10 pts) ───────────────────────────────────────────────────
    fmt = {}

    # Contact completeness (4 pts)
    has_email = bool(re.search(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}", text))
    has_phone = bool(re.search(r"\+?\d[\d\s\-\.]{7,}", text))
    has_linkedin = bool(re.search(r"linkedin", text, re.IGNORECASE))
    has_github = bool(re.search(r"github", text, re.IGNORECASE))
    has_location = bool(re.search(r"\b(?:city|state|country|remote|[A-Z][a-z]+,\s*[A-Z]{2})\b", text))

    contact_score = (
        (1.5 if has_email else 0) +
        (1.0 if has_phone else 0) +
        (0.75 if has_linkedin else 0) +
        (0.75 if has_github else 0)
    )
    fmt["contact"] = {
        "score": round(min(contact_score, 4), 1),
        "max": 4,
        "detail": ", ".join(filter(None, [
            "Email ✓" if has_email else None,
            "Phone ✓" if has_phone else None,
            "LinkedIn ✓" if has_linkedin else None,
            "GitHub ✓" if has_github else None,
        ])) or "Missing contact info",
        "status": "good" if contact_score >= 3 else "warning",
    }

    # Length (3 pts)
    word_count = len(text.split())
    if 250 <= word_count <= 800:
        length_score = 3.0
        length_detail = f"{word_count} words — ideal length"
    elif 150 <= word_count < 250:
        length_score = 2.0
        length_detail = f"{word_count} words — slightly short"
    elif 800 < word_count <= 1500:
        length_score = 2.5
        length_detail = f"{word_count} words — slightly long"
    elif word_count > 1500:
        length_score = 1.5
        length_detail = f"{word_count} words — too long, consider condensing"
    else:
        length_score = 1.0
        length_detail = f"{word_count} words — too short"

    fmt["length"] = {
        "score": length_score,
        "max": 3,
        "detail": length_detail,
        "status": "good" if length_score >= 2.5 else "warning",
    }

    # Professional links (3 pts)
    link_score = (
        (1.5 if has_linkedin else 0) +
        (1.5 if has_github else 0)
    )
    fmt["professional_links"] = {
        "score": round(min(link_score, 3), 1),
        "max": 3,
        "detail": ", ".join(filter(None, [
            "LinkedIn ✓" if has_linkedin else "LinkedIn missing",
            "GitHub ✓" if has_github else "GitHub missing",
        ])),
        "status": "good" if link_score >= 2 else "warning",
    }

    fmt_total = sum(v["score"] for v in fmt.values())

    # ── TOTAL ─────────────────────────────────────────────────────────────────
    total = round(min(content_total + sections_total + skill_score + fmt_total, 100), 1)

    # Build flat breakdown for the chart (backward compatible)
    flat_breakdown = {}
    for k, v in content.items():
        flat_breakdown[k.replace("_", " ").title()] = {
            "score": v["score"], "max": v["max"], "detail": v["detail"]
        }
    for k, v in sections_score_data.items():
        flat_breakdown[k.title()] = {
            "score": v["score"], "max": v["max"], "detail": v["detail"]
        }
    flat_breakdown["Skills"] = {
        "score": skills_data["score"], "max": skills_data["max"], "detail": skills_data["detail"]
    }
    for k, v in fmt.items():
        flat_breakdown[k.replace("_", " ").title()] = {
            "score": v["score"], "max": v["max"], "detail": v["detail"]
        }

    return {
        "total_score": total,
        "grade": _grade(total),
        "profile_type": profile,
        "feedback": _feedback(total),
        "breakdown": flat_breakdown,
        # Structured data for enhanced UI
        "content": content,
        "sections_analysis": sections_score_data,
        "skills_analysis": skills_data,
        "formatting": fmt,
        # Summary percentages (like Enhancv)
        "content_pct": round(min(content_total / 40 * 100, 100)),
        "sections_pct": round(min(sections_total / 30 * 100, 100)),
        "skills_pct": round(min(skill_score / 20 * 100, 100)),
        "formatting_pct": round(min(fmt_total / 10 * 100, 100)),
    }


def _fallback_section(section: str, text: str) -> str:
    """Try to find section content even if header wasn't detected."""
    tl = text.lower()
    patterns = {
        "education": r"\b(?:university|college|school|b\.?tech|bachelor|cgpa|gpa|degree)\b",
        "experience": r"\b(?:engineer|developer|analyst|manager|intern|company|corp|ltd)\b",
        "projects": r"\b(?:project|application|system|platform|tool|website|app)\b",
        "certifications": r"\b(?:certificate|certification|certified|nptel|coursera|oracle|guvi|udemy)\b",
        "skills": r"\b(?:python|java|javascript|html|css|sql|git|mysql|react|node)\b",
        "summary": r"\b(?:student|engineer|developer|professional|passionate|experienced)\b",
    }
    if section in patterns and re.search(patterns[section], tl):
        return text  # Return full text as fallback
    return ""


def _get_domain_keywords(detected_skills: list) -> list[str]:
    """Build a domain keyword list from detected skills + common resume terms."""
    base = [
        "experience", "skills", "education", "projects", "certifications",
        "summary", "achievements", "responsibilities", "technologies",
        "developed", "implemented", "built", "created", "designed",
        "managed", "led", "optimized", "deployed", "analyzed",
    ]
    skill_names = [s["skill"].lower() for s in detected_skills]
    return list(set(base + skill_names))


def _piecewise(value: float, points: list[tuple], max_score: float) -> float:
    """Piecewise linear interpolation."""
    for i in range(len(points) - 1):
        x0, y0 = points[i]
        x1, y1 = points[i + 1]
        if value <= x1:
            t = (value - x0) / (x1 - x0) if x1 != x0 else 1.0
            return min(y0 + t * (y1 - y0), 1.0) * max_score
    return max_score


def _grade(score: float) -> str:
    if score >= 90:   return "A+"
    elif score >= 85: return "A"
    elif score >= 78: return "B+"
    elif score >= 70: return "B"
    elif score >= 62: return "C+"
    elif score >= 52: return "C"
    elif score >= 40: return "D"
    else:             return "F"


def _feedback(score: float) -> str:
    if score >= 90:
        return "Outstanding! Your resume is highly ATS-optimized and ready to apply."
    elif score >= 85:
        return "Excellent! You're in the top tier — just fine-tune a few keywords."
    elif score >= 78:
        return "Great resume! Minor improvements will push you into the top tier."
    elif score >= 70:
        return "Good score. Add more quantified achievements and keywords to improve."
    elif score >= 62:
        return "Decent foundation. Strengthen your sections with more detail and metrics."
    elif score >= 52:
        return "Below average. Add more skills, expand sections, and quantify achievements."
    else:
        return "Needs significant work. Ensure all key sections are present and detailed."
