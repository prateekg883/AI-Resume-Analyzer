"""
Skill Extraction Service — Production Grade
Detects 200+ skills from any resume using:
  1. CSV dataset matching with smart regex (handles Node.js, C++, scikit-learn, etc.)
  2. Inline skill aliases (e.g. "JS" → JavaScript, "ML" → Machine Learning)
  3. Context-aware extraction from skill list lines
"""

import os
import re
import csv

DATASET_PATH = os.path.join(
    os.path.dirname(__file__), "..", "..", "dataset", "skills.csv"
)

# Aliases: common abbreviations/alternate names → canonical skill name
SKILL_ALIASES = {
    r"\bjs\b": "JavaScript",
    r"\bts\b": "TypeScript",
    r"\bpy\b": "Python",
    r"\bml\b": "Machine Learning",
    r"\bdl\b": "Deep Learning",
    r"\bai\b": "Artificial Intelligence",
    r"\boop\b": "OOP",
    r"\bdbms\b": "DBMS",
    r"\bos\b": "Operating Systems",
    r"\bcn\b": "Computer Networks",
    r"\bvs\s*code\b": "VS Code",
    r"\bvscode\b": "VS Code",
    r"\bc\+\+": "C++",
    r"\bc#": "C#",
    r"\bnode\b": "Node.js",
    r"\breact\.?js\b": "React",
    r"\bvue\.?js\b": "Vue.js",
    r"\bangular\.?js\b": "Angular",
    r"\bexpress\.?js\b": "Express.js",
    r"\bnext\.?js\b": "Next.js",
    r"\bnuxt\.?js\b": "Nuxt.js",
    r"\bpostgres\b": "PostgreSQL",
    r"\bmongo\b": "MongoDB",
    r"\bk8s\b": "Kubernetes",
    r"\bgcp\b": "Google Cloud",
    r"\baws\b": "AWS",
    r"\bci/cd\b": "CI/CD",
    r"\brest\b": "REST API",
    r"\brestful\b": "REST API",
    r"\bhtml5\b": "HTML",
    r"\bcss3\b": "CSS",
    r"\bsql\b": "SQL",
    r"\bnosql\b": "NoSQL",
    r"\boop\b": "OOP",
    r"\bdata\s+structures?\b": "Data Structures",
    r"\bgit\s*hub\b": "GitHub",
    r"\bms\s*office\b": "MS Office",
    r"\boffice\s*365\b": "MS Office",
    r"\blinux\b": "Linux",
    r"\bunix\b": "Linux",
    r"\bwindows\b": "Windows",
    r"\bmacos\b": "macOS",
    r"\bjupyter\b": "Jupyter",
    r"\bcolab\b": "Google Colab",
    r"\bfigma\b": "Figma",
    r"\bcanva\b": "Canva",
    r"\bwordpress\b": "WordPress",
    r"\bshopify\b": "Shopify",
    r"\bsalesforce\b": "Salesforce",
    r"\bjira\b": "Jira",
    r"\btrello\b": "Trello",
    r"\bslack\b": "Slack",
    r"\bpostman\b": "Postman",
    r"\bswagger\b": "Swagger",
    r"\bselenium\b": "Selenium",
    r"\bjunit\b": "JUnit",
    r"\bpytest\b": "Pytest",
    r"\bmatplotlib\b": "Matplotlib",
    r"\bseaborn\b": "Seaborn",
    r"\bpandas\b": "Pandas",
    r"\bnumpy\b": "NumPy",
    r"\bscikit.?learn\b": "scikit-learn",
    r"\btensorflow\b": "TensorFlow",
    r"\bpytorch\b": "PyTorch",
    r"\bkeras\b": "Keras",
    r"\bhugging\s*face\b": "Hugging Face",
    r"\bopenai\b": "OpenAI",
    r"\blangchain\b": "LangChain",
    r"\bspring\s*boot\b": "Spring Boot",
    r"\bhibernate\b": "Hibernate",
    r"\bmaven\b": "Maven",
    r"\bgradle\b": "Gradle",
    r"\bdocker\b": "Docker",
    r"\bkubernetes\b": "Kubernetes",
    r"\bterraform\b": "Terraform",
    r"\bansible\b": "Ansible",
    r"\bjenkins\b": "Jenkins",
    r"\bgithub\s*actions\b": "GitHub Actions",
    r"\bnginx\b": "Nginx",
    r"\bapache\b": "Apache",
    r"\bredis\b": "Redis",
    r"\belasticsearch\b": "Elasticsearch",
    r"\bkafka\b": "Kafka",
    r"\brabbitmq\b": "RabbitMQ",
    r"\bgraphql\b": "GraphQL",
    r"\bgrpc\b": "gRPC",
    r"\bwebsocket\b": "WebSocket",
    r"\bblockchain\b": "Blockchain",
    r"\bsolidity\b": "Solidity",
    r"\bweb3\b": "Web3",
    r"\bflutter\b": "Flutter",
    r"\bdart\b": "Dart",
    r"\bswift\b": "Swift",
    r"\bkotlin\b": "Kotlin",
    r"\bxcode\b": "Xcode",
    r"\bandroid\s*studio\b": "Android Studio",
    r"\bscrum\b": "Scrum",
    r"\bagile\b": "Agile",
    r"\bkanban\b": "Kanban",
    r"\bci[\s/]cd\b": "CI/CD",
}

# Extra skills not in CSV but commonly found in resumes
EXTRA_SKILLS = [
    ("C", "Programming"), ("C++", "Programming"), ("C#", "Programming"),
    ("R", "Programming"), ("MATLAB", "Programming"), ("Scala", "Programming"),
    ("Perl", "Programming"), ("Shell", "Programming"), ("Bash", "Programming"),
    ("PowerShell", "Programming"), ("Assembly", "Programming"),
    ("Data Structures", "Computer Science"), ("Algorithms", "Computer Science"),
    ("OOP", "Computer Science"), ("DBMS", "Database"), ("SQL", "Database"),
    ("NoSQL", "Database"), ("Operating Systems", "Computer Science"),
    ("Computer Networks", "Computer Science"), ("System Design", "Computer Science"),
    ("Design Patterns", "Computer Science"), ("Microservices", "Backend"),
    ("REST API", "Backend"), ("GraphQL", "Backend"), ("gRPC", "Backend"),
    ("WebSocket", "Backend"), ("OAuth", "Backend"), ("JWT", "Backend"),
    ("VS Code", "Tools"), ("IntelliJ", "Tools"), ("Eclipse", "Tools"),
    ("Xcode", "Tools"), ("Android Studio", "Tools"), ("Jupyter", "Tools"),
    ("Google Colab", "Tools"), ("Figma", "Tools"), ("Canva", "Tools"),
    ("Postman", "Tools"), ("Swagger", "Tools"), ("Insomnia", "Tools"),
    ("Trello", "Tools"), ("Slack", "Tools"), ("Notion", "Tools"),
    ("MS Office", "Tools"), ("Excel", "Tools"), ("PowerPoint", "Tools"),
    ("Tableau", "Data Science"), ("Power BI", "Data Science"),
    ("Matplotlib", "Data Science"), ("Seaborn", "Data Science"),
    ("Pandas", "Data Science"), ("NumPy", "Data Science"),
    ("scikit-learn", "AI/ML"), ("TensorFlow", "AI/ML"), ("PyTorch", "AI/ML"),
    ("Keras", "AI/ML"), ("Hugging Face", "AI/ML"), ("OpenAI", "AI/ML"),
    ("LangChain", "AI/ML"), ("NLP", "AI/ML"), ("Computer Vision", "AI/ML"),
    ("Deep Learning", "AI/ML"), ("Machine Learning", "AI/ML"),
    ("Artificial Intelligence", "AI/ML"), ("Neural Networks", "AI/ML"),
    ("Reinforcement Learning", "AI/ML"), ("Transfer Learning", "AI/ML"),
    ("Teamwork", "Soft Skills"), ("Communication", "Soft Skills"),
    ("Leadership", "Soft Skills"), ("Problem Solving", "Soft Skills"),
    ("Critical Thinking", "Soft Skills"), ("Time Management", "Soft Skills"),
    ("Adaptability", "Soft Skills"), ("Creativity", "Soft Skills"),
    ("Collaboration", "Soft Skills"), ("Analytical Skills", "Soft Skills"),
    ("Scrum", "Methodology"), ("Agile", "Methodology"), ("Kanban", "Methodology"),
    ("TDD", "Methodology"), ("BDD", "Methodology"), ("DevOps", "Methodology"),
    ("CI/CD", "DevOps"), ("GitHub Actions", "DevOps"), ("GitLab CI", "DevOps"),
    ("Linux", "DevOps"), ("Windows", "Tools"), ("macOS", "Tools"),
    ("Blockchain", "Emerging Tech"), ("Web3", "Emerging Tech"),
    ("Solidity", "Emerging Tech"), ("Flutter", "Mobile"),
    ("Dart", "Mobile"), ("Swift", "Mobile"), ("Kotlin", "Mobile"),
    ("React Native", "Mobile"), ("Ionic", "Mobile"),
    ("Spring Boot", "Backend"), ("Hibernate", "Backend"),
    ("Maven", "Tools"), ("Gradle", "Tools"), ("npm", "Tools"),
    ("Webpack", "Tools"), ("Vite", "Tools"), ("Babel", "Tools"),
    ("Jest", "Testing"), ("Pytest", "Testing"), ("JUnit", "Testing"),
    ("Selenium", "Testing"), ("Cypress", "Testing"), ("Playwright", "Testing"),
    ("Nginx", "DevOps"), ("Apache", "DevOps"), ("Redis", "Database"),
    ("Elasticsearch", "Database"), ("Kafka", "Backend"), ("RabbitMQ", "Backend"),
    ("Terraform", "DevOps"), ("Ansible", "DevOps"), ("Puppet", "DevOps"),
    ("Chef", "DevOps"), ("Prometheus", "DevOps"), ("Grafana", "DevOps"),
    ("Hadoop", "Data Science"), ("Spark", "Data Science"), ("Airflow", "Data Science"),
    ("Hive", "Data Science"), ("Pig", "Data Science"),
    ("WordPress", "CMS"), ("Shopify", "CMS"), ("Drupal", "CMS"),
    ("Salesforce", "CRM"), ("HubSpot", "CRM"),
    ("Jira", "Methodology"), ("Confluence", "Methodology"),
]

_skills_db: list[dict] = []
_patterns: list[tuple[dict, re.Pattern]] = []
_alias_patterns: list[tuple[re.Pattern, str, str]] = []
_loaded = False


def _build_pattern(skill: str) -> re.Pattern:
    """Build a case-insensitive pattern that handles special chars in skill names."""
    escaped = re.escape(skill)
    # Use lookaround to avoid matching inside longer words
    return re.compile(r"(?<![a-zA-Z0-9])" + escaped + r"(?![a-zA-Z0-9])", re.IGNORECASE)


def _load_skills():
    global _skills_db, _patterns, _alias_patterns, _loaded
    if _loaded:
        return

    seen_skills: set[str] = set()

    # Load from CSV
    try:
        with open(DATASET_PATH, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                skill = row["skill"].strip()
                category = row["category"].strip()
                if skill.lower() not in seen_skills:
                    _skills_db.append({"skill": skill, "category": category})
                    seen_skills.add(skill.lower())
    except FileNotFoundError:
        pass

    # Add extra skills not in CSV
    for skill, category in EXTRA_SKILLS:
        if skill.lower() not in seen_skills:
            _skills_db.append({"skill": skill, "category": category})
            seen_skills.add(skill.lower())

    # Pre-compile patterns
    _patterns = [(entry, _build_pattern(entry["skill"])) for entry in _skills_db]

    # Pre-compile alias patterns
    for alias_pattern, canonical_name in SKILL_ALIASES.items():
        # Find category for canonical name
        category = "General"
        for entry in _skills_db:
            if entry["skill"].lower() == canonical_name.lower():
                category = entry["category"]
                break
        _alias_patterns.append((
            re.compile(alias_pattern, re.IGNORECASE),
            canonical_name,
            category
        ))

    _loaded = True


_load_skills()


def extract_skills(text: str) -> list[dict]:
    """
    Extract all skills from resume text.
    Returns list of {"skill": str, "category": str} dicts, deduplicated.
    """
    detected: list[dict] = []
    seen: set[str] = set()

    # Pass 1: Direct pattern matching from skills database
    for entry, pattern in _patterns:
        skill_lower = entry["skill"].lower()
        if skill_lower not in seen and pattern.search(text):
            detected.append({"skill": entry["skill"], "category": entry["category"]})
            seen.add(skill_lower)

    # Pass 2: Alias matching (catches abbreviations and alternate names)
    for alias_re, canonical, category in _alias_patterns:
        canonical_lower = canonical.lower()
        if canonical_lower not in seen and alias_re.search(text):
            detected.append({"skill": canonical, "category": category})
            seen.add(canonical_lower)

    # Pass 3: Extract from comma-separated skill lines
    # e.g. "Programming Languages: C, Java, Python"
    inline_skills = _extract_inline_skills(text, seen)
    detected.extend(inline_skills)

    return detected


def _extract_inline_skills(text: str, already_seen: set[str]) -> list[dict]:
    """
    Extract skills from lines like:
      "Programming Languages: C, Java, Python (Basics)"
      "Tools: Git, GitHub, VS Code"
    """
    extra: list[dict] = []
    seen_local = set(already_seen)

    # Find lines with a label followed by colon and comma-separated items
    skill_line_pattern = re.compile(
        r"(?:programming\s*languages?|languages?|tools?|frameworks?|"
        r"databases?|technologies|platforms?|libraries?|skills?)\s*:?\s*(.+)",
        re.IGNORECASE
    )

    for line in text.split("\n"):
        m = skill_line_pattern.search(line)
        if m:
            items_str = m.group(1)
            # Split by comma, slash, pipe, or bullet
            items = re.split(r"[,/|•&]", items_str)
            for item in items:
                # Clean up: remove parenthetical notes like "(Basics)"
                item = re.sub(r"\(.*?\)", "", item).strip()
                item = re.sub(r"[^\w\s\.\+\#\-]", "", item).strip()
                if 1 <= len(item) <= 30 and item.lower() not in seen_local:
                    # Try to find in our database for proper categorization
                    category = _guess_category(item)
                    extra.append({"skill": item, "category": category})
                    seen_local.add(item.lower())

    return extra


def _guess_category(skill: str) -> str:
    """Guess category for a skill not in the database."""
    skill_lower = skill.lower()
    if re.search(r"\b(python|java|c\+\+|javascript|typescript|ruby|go|rust|scala|kotlin|swift|php|r\b|matlab|perl|bash|shell)\b", skill_lower):
        return "Programming"
    if re.search(r"\b(react|angular|vue|html|css|sass|bootstrap|tailwind|jquery|next|nuxt)\b", skill_lower):
        return "Frontend"
    if re.search(r"\b(node|express|django|flask|spring|laravel|rails|fastapi|asp\.net)\b", skill_lower):
        return "Backend"
    if re.search(r"\b(mysql|postgresql|mongodb|redis|sqlite|oracle|sql\s*server|cassandra|dynamodb|firebase)\b", skill_lower):
        return "Database"
    if re.search(r"\b(aws|azure|gcp|google\s*cloud|heroku|vercel|netlify|digitalocean)\b", skill_lower):
        return "Cloud"
    if re.search(r"\b(docker|kubernetes|jenkins|git|github|gitlab|ci/cd|terraform|ansible|linux|nginx)\b", skill_lower):
        return "DevOps"
    if re.search(r"\b(machine\s*learning|deep\s*learning|tensorflow|pytorch|keras|nlp|ai|neural|scikit)\b", skill_lower):
        return "AI/ML"
    if re.search(r"\b(pandas|numpy|matplotlib|seaborn|tableau|power\s*bi|spark|hadoop|data)\b", skill_lower):
        return "Data Science"
    if re.search(r"\b(communication|leadership|teamwork|problem|critical|time\s*management|adaptability)\b", skill_lower):
        return "Soft Skills"
    return "Technical"


def get_skills_by_category(skills: list[dict]) -> dict:
    grouped: dict[str, list[str]] = {}
    for item in skills:
        cat = item["category"]
        grouped.setdefault(cat, []).append(item["skill"])
    return grouped


def get_all_skills_list() -> list[str]:
    return [entry["skill"] for entry in _skills_db]
