"""
Resume Parser Service — Production Grade
Robustly extracts sections from ANY resume format using multi-strategy detection:
  1. ALL-CAPS headers  (EDUCATION, SKILLS, PROJECTS)
  2. Title-case headers (Education, Technical Skills)
  3. Bold-like patterns (underscores, dashes used as separators)
  4. Keyword matching with broad synonym lists
"""

import re

_nlp = None

def _get_nlp():
    global _nlp
    if _nlp is None:
        try:
            import spacy
            _nlp = spacy.load("en_core_web_sm")
        except Exception:
            _nlp = False
    return _nlp if _nlp else None


# ─── Comprehensive section header synonyms ────────────────────────────────────
SECTION_PATTERNS = {
    "summary": (
        r"^(summary|objective|profile|about\s*me|career\s*objective|"
        r"professional\s*summary|overview|career\s*profile|personal\s*statement|"
        r"professional\s*profile|introduction|about)$"
    ),
    "skills": (
        r"^(skills|technical\s*skills|core\s*competencies|technologies|expertise|"
        r"tech\s*stack|tools|tools\s*&\s*technologies|key\s*skills|"
        r"programming\s*skills|it\s*skills|technical\s*expertise|"
        r"areas\s*of\s*expertise|competencies|technical\s*proficiencies|"
        r"languages\s*&\s*tools|soft\s*skills)$"
    ),
    "experience": (
        r"^(experience|work\s*experience|employment|work\s*history|"
        r"professional\s*experience|internship|internships|job\s*history|"
        r"career\s*history|work|positions|employment\s*history|"
        r"relevant\s*experience|industry\s*experience|professional\s*background)$"
    ),
    "education": (
        r"^(education|academic|qualification|qualifications|degree|"
        r"educational\s*background|academic\s*background|schooling|"
        r"academics|educational\s*qualifications|academic\s*qualifications|"
        r"training\s*&\s*education|education\s*&\s*training)$"
    ),
    "projects": (
        r"^(projects?|personal\s*projects?|academic\s*projects?|portfolio|"
        r"side\s*projects?|open\s*source|notable\s*projects?|key\s*projects?|"
        r"project\s*experience|selected\s*projects?|technical\s*projects?)$"
    ),
    "certifications": (
        r"^(certifications?|certificates?|awards?|achievements?|honors?|"
        r"accomplishments?|licenses?|credentials|professional\s*development|"
        r"courses?|training|online\s*courses?|moocs?|badges?)$"
    ),
    "contact": (
        r"^(contact|personal\s*information|personal\s*details|"
        r"contact\s*information|contact\s*details|reach\s*me)$"
    ),
    "languages": (
        r"^(languages?|spoken\s*languages?|language\s*proficiency)$"
    ),
    "interests": (
        r"^(interests?|hobbies|hobbies\s*&\s*interests?|activities|"
        r"extracurricular|volunteer|volunteering)$"
    ),
    "references": (
        r"^(references?|referees?)$"
    ),
}


def parse_sections(text: str) -> dict:
    """
    Parse resume text into labeled sections.
    Uses multi-strategy header detection for maximum coverage.
    """
    lines = text.split("\n")
    sections: dict[str, str] = {}
    current_section = "general"
    current_lines: list[str] = []

    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue

        matched = _detect_section_header(stripped)
        if matched:
            if current_lines:
                content = "\n".join(current_lines).strip()
                if content:
                    # Merge if section already exists (some resumes repeat headers)
                    if current_section in sections:
                        sections[current_section] += "\n" + content
                    else:
                        sections[current_section] = content
            current_section = matched
            current_lines = []
        else:
            current_lines.append(stripped)

    # Save last section
    if current_lines:
        content = "\n".join(current_lines).strip()
        if content:
            if current_section in sections:
                sections[current_section] += "\n" + content
            else:
                sections[current_section] = content

    return sections


def _detect_section_header(line: str) -> str | None:
    """
    Multi-strategy section header detection.
    Returns section key or None.
    """
    # Must be reasonably short
    if len(line) > 100:
        return None

    # Strip common decorators: bullets, dashes, underscores, colons, numbers
    clean = re.sub(r"^[\s\-•*#=_|]+|[\s\-•*#=_|:]+$", "", line).strip()
    if not clean:
        return None

    # Strategy 1: Exact ALL-CAPS match (very reliable)
    if clean.isupper() and 2 <= len(clean.split()) <= 5:
        clean_lower = clean.lower()
        for section, pattern in SECTION_PATTERNS.items():
            if re.match(pattern, clean_lower, re.IGNORECASE):
                return section

    # Strategy 2: Title Case or mixed case — match against patterns
    clean_lower = clean.lower()
    # Only try if it looks like a header (short, no sentence-ending punctuation)
    if len(clean.split()) <= 6 and not clean.endswith((".","!","?",",")):
        for section, pattern in SECTION_PATTERNS.items():
            if re.match(pattern, clean_lower, re.IGNORECASE):
                return section

    return None


def extract_contact_info(text: str) -> dict:
    """Extract email, phone, LinkedIn, GitHub, and portfolio from resume text."""
    contact = {}

    # Email
    m = re.search(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}", text)
    if m:
        contact["email"] = m.group()

    # Phone — international formats
    m = re.search(
        r"(\+?\d{1,3}[\s\-.]?)?\(?\d{3,5}\)?[\s\-.]?\d{3,4}[\s\-.]?\d{3,4}", text
    )
    if m:
        contact["phone"] = m.group().strip()

    # LinkedIn
    m = re.search(r"linkedin\.com/in/[\w\-]+", text, re.IGNORECASE)
    if m:
        contact["linkedin"] = m.group()
    elif re.search(r"\blinkedin\b", text, re.IGNORECASE):
        contact["linkedin"] = "LinkedIn (URL not detected)"

    # GitHub
    m = re.search(r"github\.com/[\w\-]+", text, re.IGNORECASE)
    if m:
        contact["github"] = m.group()
    elif re.search(r"\bgithub\b", text, re.IGNORECASE):
        contact["github"] = "GitHub (URL not detected)"

    # Portfolio / website
    m = re.search(r"https?://(?!linkedin|github)[^\s]+", text, re.IGNORECASE)
    if m:
        contact["portfolio"] = m.group()

    return contact


def extract_name(text: str) -> str:
    """Extract candidate name — tries spaCy NER first, then heuristics."""
    nlp = _get_nlp()
    if nlp:
        doc = nlp(text[:600])
        for ent in doc.ents:
            if ent.label_ == "PERSON" and len(ent.text.split()) >= 2:
                return ent.text

    # Heuristic: first non-empty line that looks like a name
    for line in text.split("\n"):
        stripped = line.strip()
        # Name: 2-4 words, no digits, no special chars except spaces/dots/hyphens
        if stripped and 2 <= len(stripped.split()) <= 4:
            if re.match(r"^[A-Za-z][A-Za-z\s.\-']+$", stripped):
                return stripped

    return "Unknown"
