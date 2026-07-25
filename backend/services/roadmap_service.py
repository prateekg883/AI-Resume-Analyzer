"""
Career Roadmap Service — AI Resume Analyzer
Generates personalized career roadmaps based on detected skills and job role matches.
Rule-based + pattern matching (no external API needed).
"""

# ─── Career path definitions ───────────────────────────────────────────────────
# Each path defines: trigger skills, title, phases with skills/resources/certs
CAREER_PATHS = {
    "Full Stack Developer": {
        "triggers": ["react", "node.js", "javascript", "express.js", "html", "css", "typescript"],
        "min_triggers": 3,
        "icon": "🌐",
        "timeline": "6–12 months",
        "avg_salary": "$85k–$130k",
        "demand": "Very High",
        "phases": [
            {
                "phase": 1,
                "title": "Foundation",
                "duration": "0–2 months",
                "skills_to_learn": ["HTML5", "CSS3", "JavaScript ES6+", "Git & GitHub", "VS Code"],
                "resources": [
                    {"title": "The Odin Project", "url": "https://www.theodinproject.com", "type": "free"},
                    {"title": "freeCodeCamp Web Dev", "url": "https://www.freecodecamp.org", "type": "free"},
                ],
                "milestone": "Build 3 static responsive websites",
            },
            {
                "phase": 2,
                "title": "Frontend Mastery",
                "duration": "2–5 months",
                "skills_to_learn": ["React", "TypeScript", "Tailwind CSS", "REST APIs", "Testing (Jest)"],
                "resources": [
                    {"title": "React Official Docs", "url": "https://react.dev", "type": "free"},
                    {"title": "Full Stack Open (Helsinki)", "url": "https://fullstackopen.com", "type": "free"},
                ],
                "milestone": "Ship a full React app with API integration",
            },
            {
                "phase": 3,
                "title": "Backend & Databases",
                "duration": "5–8 months",
                "skills_to_learn": ["Node.js", "Express.js", "PostgreSQL", "MongoDB", "JWT Auth"],
                "resources": [
                    {"title": "Node.js Official Docs", "url": "https://nodejs.org/en/docs", "type": "free"},
                    {"title": "MongoDB University", "url": "https://learn.mongodb.com", "type": "free"},
                ],
                "milestone": "Build a full-stack CRUD app with authentication",
            },
            {
                "phase": 4,
                "title": "Production & DevOps",
                "duration": "8–12 months",
                "skills_to_learn": ["Docker", "CI/CD", "AWS/Vercel", "Redis", "System Design basics"],
                "resources": [
                    {"title": "Docker Getting Started", "url": "https://docs.docker.com/get-started", "type": "free"},
                    {"title": "AWS Free Tier", "url": "https://aws.amazon.com/free", "type": "free"},
                ],
                "milestone": "Deploy a production app with CI/CD pipeline",
            },
        ],
        "certifications": [
            {"name": "Meta Frontend Developer", "provider": "Coursera/Meta", "url": "https://www.coursera.org/professional-certificates/meta-front-end-developer"},
            {"name": "AWS Cloud Practitioner", "provider": "Amazon", "url": "https://aws.amazon.com/certification/certified-cloud-practitioner"},
        ],
    },

    "Data Scientist": {
        "triggers": ["python", "machine learning", "pandas", "numpy", "scikit-learn", "tensorflow", "data science", "statistics"],
        "min_triggers": 3,
        "icon": "📊",
        "timeline": "8–14 months",
        "avg_salary": "$90k–$145k",
        "demand": "Very High",
        "phases": [
            {
                "phase": 1,
                "title": "Programming & Math",
                "duration": "0–2 months",
                "skills_to_learn": ["Python", "Statistics", "Linear Algebra", "Pandas", "NumPy", "Matplotlib"],
                "resources": [
                    {"title": "Python for Everybody (Coursera)", "url": "https://www.coursera.org/specializations/python", "type": "free audit"},
                    {"title": "Khan Academy Statistics", "url": "https://www.khanacademy.org/math/statistics-probability", "type": "free"},
                ],
                "milestone": "Complete 5 data analysis projects on Kaggle",
            },
            {
                "phase": 2,
                "title": "Machine Learning Core",
                "duration": "2–6 months",
                "skills_to_learn": ["scikit-learn", "Supervised Learning", "Unsupervised Learning", "Feature Engineering", "Model Evaluation"],
                "resources": [
                    {"title": "Hands-On ML with Scikit-Learn (book)", "url": "https://www.oreilly.com/library/view/hands-on-machine-learning/9781492032632", "type": "paid"},
                    {"title": "ML Crash Course (Google)", "url": "https://developers.google.com/machine-learning/crash-course", "type": "free"},
                ],
                "milestone": "Win or place in a Kaggle competition",
            },
            {
                "phase": 3,
                "title": "Deep Learning & NLP",
                "duration": "6–10 months",
                "skills_to_learn": ["TensorFlow/PyTorch", "Neural Networks", "NLP", "Computer Vision", "Transformers"],
                "resources": [
                    {"title": "fast.ai Practical DL", "url": "https://course.fast.ai", "type": "free"},
                    {"title": "Hugging Face NLP Course", "url": "https://huggingface.co/learn/nlp-course", "type": "free"},
                ],
                "milestone": "Build and deploy an NLP or CV model",
            },
            {
                "phase": 4,
                "title": "MLOps & Production",
                "duration": "10–14 months",
                "skills_to_learn": ["MLflow", "Docker", "Cloud ML (AWS SageMaker)", "Data Pipelines", "Monitoring"],
                "resources": [
                    {"title": "MLOps Zoomcamp", "url": "https://github.com/DataTalksClub/mlops-zoomcamp", "type": "free"},
                ],
                "milestone": "Deploy a model to production with monitoring",
            },
        ],
        "certifications": [
            {"name": "Google Professional Data Engineer", "provider": "Google Cloud", "url": "https://cloud.google.com/certification/data-engineer"},
            {"name": "IBM Data Science Professional", "provider": "Coursera/IBM", "url": "https://www.coursera.org/professional-certificates/ibm-data-science"},
            {"name": "TensorFlow Developer Certificate", "provider": "Google", "url": "https://www.tensorflow.org/certificate"},
        ],
    },

    "DevOps / Cloud Engineer": {
        "triggers": ["docker", "kubernetes", "aws", "terraform", "jenkins", "ci/cd", "linux", "ansible", "devops"],
        "min_triggers": 2,
        "icon": "☁️",
        "timeline": "8–14 months",
        "avg_salary": "$95k–$155k",
        "demand": "High",
        "phases": [
            {
                "phase": 1,
                "title": "Linux & Networking",
                "duration": "0–2 months",
                "skills_to_learn": ["Linux CLI", "Bash Scripting", "Networking Basics", "Git", "Python basics"],
                "resources": [
                    {"title": "Linux Journey", "url": "https://linuxjourney.com", "type": "free"},
                    {"title": "Bash Scripting Tutorial", "url": "https://linuxconfig.org/bash-scripting-tutorial", "type": "free"},
                ],
                "milestone": "Automate 5 tasks with Bash scripts",
            },
            {
                "phase": 2,
                "title": "Containers & CI/CD",
                "duration": "2–5 months",
                "skills_to_learn": ["Docker", "Docker Compose", "GitHub Actions", "Jenkins", "Nginx"],
                "resources": [
                    {"title": "Play with Docker", "url": "https://labs.play-with-docker.com", "type": "free"},
                    {"title": "GitHub Actions Docs", "url": "https://docs.github.com/en/actions", "type": "free"},
                ],
                "milestone": "Set up a full CI/CD pipeline for a project",
            },
            {
                "phase": 3,
                "title": "Cloud Platforms",
                "duration": "5–9 months",
                "skills_to_learn": ["AWS Core Services", "Terraform", "Infrastructure as Code", "Kubernetes basics"],
                "resources": [
                    {"title": "AWS Skill Builder", "url": "https://skillbuilder.aws", "type": "free"},
                    {"title": "Terraform Getting Started", "url": "https://developer.hashicorp.com/terraform/tutorials", "type": "free"},
                ],
                "milestone": "Deploy a 3-tier app on AWS with Terraform",
            },
            {
                "phase": 4,
                "title": "Kubernetes & Observability",
                "duration": "9–14 months",
                "skills_to_learn": ["Kubernetes (K8s)", "Helm", "Prometheus", "Grafana", "ELK Stack"],
                "resources": [
                    {"title": "Kubernetes.io Tutorials", "url": "https://kubernetes.io/docs/tutorials", "type": "free"},
                    {"title": "KodeKloud DevOps", "url": "https://kodekloud.com", "type": "paid"},
                ],
                "milestone": "Manage a K8s cluster with full observability stack",
            },
        ],
        "certifications": [
            {"name": "AWS Solutions Architect Associate", "provider": "Amazon", "url": "https://aws.amazon.com/certification/certified-solutions-architect-associate"},
            {"name": "Certified Kubernetes Administrator (CKA)", "provider": "CNCF", "url": "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka"},
            {"name": "HashiCorp Terraform Associate", "provider": "HashiCorp", "url": "https://www.hashicorp.com/certification/terraform-associate"},
        ],
    },

    "Backend Developer": {
        "triggers": ["python", "java", "node.js", "rest api", "sql", "flask", "django", "spring boot", "postgresql", "mongodb"],
        "min_triggers": 3,
        "icon": "⚙️",
        "timeline": "6–12 months",
        "avg_salary": "$80k–$130k",
        "demand": "High",
        "phases": [
            {
                "phase": 1,
                "title": "Language & Fundamentals",
                "duration": "0–2 months",
                "skills_to_learn": ["Python or Java (pick one)", "Data Structures & Algorithms", "OOP", "Git"],
                "resources": [
                    {"title": "CS50 (Harvard)", "url": "https://cs50.harvard.edu/x", "type": "free"},
                    {"title": "LeetCode Easy Problems", "url": "https://leetcode.com/problemset/all/?difficulty=EASY", "type": "free"},
                ],
                "milestone": "Solve 50 LeetCode Easy/Medium problems",
            },
            {
                "phase": 2,
                "title": "API Development",
                "duration": "2–5 months",
                "skills_to_learn": ["REST APIs", "Flask/Django or Spring Boot", "HTTP/S", "JSON", "Authentication (JWT)"],
                "resources": [
                    {"title": "Flask Mega-Tutorial", "url": "https://blog.miguelgrinberg.com/post/the-flask-mega-tutorial-part-i-hello-world", "type": "free"},
                    {"title": "REST API Design Best Practices", "url": "https://restfulapi.net", "type": "free"},
                ],
                "milestone": "Build a fully documented REST API",
            },
            {
                "phase": 3,
                "title": "Databases",
                "duration": "5–8 months",
                "skills_to_learn": ["PostgreSQL", "MongoDB", "Redis", "SQL Optimization", "Database Design"],
                "resources": [
                    {"title": "PostgreSQL Tutorial", "url": "https://www.postgresqltutorial.com", "type": "free"},
                    {"title": "MongoDB University", "url": "https://learn.mongodb.com", "type": "free"},
                ],
                "milestone": "Design and optimize a production database schema",
            },
            {
                "phase": 4,
                "title": "Scalability & Architecture",
                "duration": "8–12 months",
                "skills_to_learn": ["Microservices", "Message Queues (Kafka/RabbitMQ)", "Caching", "System Design"],
                "resources": [
                    {"title": "System Design Primer (GitHub)", "url": "https://github.com/donnemartin/system-design-primer", "type": "free"},
                    {"title": "Designing Data-Intensive Applications", "url": "https://dataintensive.net", "type": "paid"},
                ],
                "milestone": "Design a scalable system for 1M+ users",
            },
        ],
        "certifications": [
            {"name": "Oracle Java SE 17 Developer", "provider": "Oracle", "url": "https://education.oracle.com/java-se-17-developer/pexam_1Z0-829"},
            {"name": "MongoDB Certified Developer", "provider": "MongoDB", "url": "https://university.mongodb.com/certification"},
        ],
    },

    "Mobile App Developer": {
        "triggers": ["flutter", "react native", "swift", "kotlin", "android", "ios", "dart", "mobile"],
        "min_triggers": 2,
        "icon": "📱",
        "timeline": "6–12 months",
        "avg_salary": "$85k–$135k",
        "demand": "High",
        "phases": [
            {
                "phase": 1,
                "title": "Programming Foundation",
                "duration": "0–2 months",
                "skills_to_learn": ["Dart (Flutter) or Kotlin (Android)", "OOP", "Data Structures", "Git"],
                "resources": [
                    {"title": "Flutter Official Docs", "url": "https://docs.flutter.dev", "type": "free"},
                    {"title": "Android Developers (Kotlin)", "url": "https://developer.android.com/courses", "type": "free"},
                ],
                "milestone": "Build your first mobile app (counter/todo)",
            },
            {
                "phase": 2,
                "title": "UI & State Management",
                "duration": "2–5 months",
                "skills_to_learn": ["Flutter widgets / Jetpack Compose", "State Management (Provider/Riverpod)", "Navigation", "Animations"],
                "resources": [
                    {"title": "Flutter & Dart Bootcamp (Udemy)", "url": "https://www.udemy.com/course/flutter-bootcamp-with-dart", "type": "paid"},
                ],
                "milestone": "Build a multi-screen app with state management",
            },
            {
                "phase": 3,
                "title": "APIs & Storage",
                "duration": "5–8 months",
                "skills_to_learn": ["REST APIs", "Firebase", "SQLite/Hive", "Push Notifications", "Authentication"],
                "resources": [
                    {"title": "Firebase for Flutter", "url": "https://firebase.google.com/docs/flutter/setup", "type": "free"},
                ],
                "milestone": "Ship an app with real-time data and auth",
            },
            {
                "phase": 4,
                "title": "Publishing & Performance",
                "duration": "8–12 months",
                "skills_to_learn": ["App Store & Play Store publishing", "Performance optimization", "Testing", "Analytics"],
                "resources": [
                    {"title": "Google Play Academy", "url": "https://play.google.com/academy", "type": "free"},
                ],
                "milestone": "Publish an app with 100+ real users",
            },
        ],
        "certifications": [
            {"name": "Google Associate Android Developer", "provider": "Google", "url": "https://developers.google.com/certification/associate-android-developer"},
        ],
    },

    "AI/ML Engineer": {
        "triggers": ["machine learning", "deep learning", "tensorflow", "pytorch", "nlp", "computer vision", "ai", "neural networks", "langchain", "hugging face"],
        "min_triggers": 2,
        "icon": "🤖",
        "timeline": "10–18 months",
        "avg_salary": "$100k–$170k",
        "demand": "Explosive",
        "phases": [
            {
                "phase": 1,
                "title": "Math & Python",
                "duration": "0–3 months",
                "skills_to_learn": ["Python", "Linear Algebra", "Calculus", "Probability", "NumPy", "Pandas"],
                "resources": [
                    {"title": "3Blue1Brown Linear Algebra", "url": "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab", "type": "free"},
                    {"title": "Python Data Science Handbook", "url": "https://jakevdp.github.io/PythonDataScienceHandbook", "type": "free"},
                ],
                "milestone": "Implement ML algorithms from scratch in NumPy",
            },
            {
                "phase": 2,
                "title": "Classical ML",
                "duration": "3–6 months",
                "skills_to_learn": ["scikit-learn", "Regression/Classification", "Ensemble Methods", "Feature Engineering", "Model Evaluation"],
                "resources": [
                    {"title": "Andrew Ng ML Course (Coursera)", "url": "https://www.coursera.org/specializations/machine-learning-introduction", "type": "free audit"},
                    {"title": "Kaggle Learn", "url": "https://www.kaggle.com/learn", "type": "free"},
                ],
                "milestone": "Achieve top 25% in a Kaggle tabular competition",
            },
            {
                "phase": 3,
                "title": "Deep Learning",
                "duration": "6–12 months",
                "skills_to_learn": ["PyTorch", "CNNs", "RNNs/LSTMs", "Transformers", "Transfer Learning", "Hugging Face"],
                "resources": [
                    {"title": "Deep Learning Specialization (Coursera)", "url": "https://www.coursera.org/specializations/deep-learning", "type": "free audit"},
                    {"title": "fast.ai", "url": "https://course.fast.ai", "type": "free"},
                ],
                "milestone": "Fine-tune a pre-trained model on a custom dataset",
            },
            {
                "phase": 4,
                "title": "LLMs & Production AI",
                "duration": "12–18 months",
                "skills_to_learn": ["LangChain", "RAG", "LLM Fine-tuning", "Vector Databases", "MLOps", "API Integration"],
                "resources": [
                    {"title": "LangChain Docs", "url": "https://python.langchain.com/docs", "type": "free"},
                    {"title": "DeepLearning.AI Short Courses", "url": "https://www.deeplearning.ai/short-courses", "type": "free"},
                ],
                "milestone": "Build and deploy a production LLM application",
            },
        ],
        "certifications": [
            {"name": "TensorFlow Developer Certificate", "provider": "Google", "url": "https://www.tensorflow.org/certificate"},
            {"name": "AWS Certified Machine Learning Specialty", "provider": "Amazon", "url": "https://aws.amazon.com/certification/certified-machine-learning-specialty"},
            {"name": "Deep Learning Specialization", "provider": "Coursera/DeepLearning.AI", "url": "https://www.coursera.org/specializations/deep-learning"},
        ],
    },
}

# Skill category → career path affinity scoring
CATEGORY_AFFINITY = {
    "Frontend": ["Full Stack Developer", "Mobile App Developer"],
    "Backend": ["Full Stack Developer", "Backend Developer"],
    "AI/ML": ["AI/ML Engineer", "Data Scientist"],
    "Data Science": ["Data Scientist", "AI/ML Engineer"],
    "DevOps": ["DevOps / Cloud Engineer", "Backend Developer"],
    "Cloud": ["DevOps / Cloud Engineer", "Full Stack Developer"],
    "Mobile": ["Mobile App Developer"],
    "Programming": ["Full Stack Developer", "Backend Developer", "AI/ML Engineer", "Data Scientist"],
    "Database": ["Backend Developer", "Data Scientist", "Full Stack Developer"],
}


def generate_career_roadmap(detected_skills: list[dict], job_roles: list[dict]) -> dict:
    """
    Generate a personalized career roadmap based on the candidate's skills and top job matches.

    Args:
        detected_skills: List of {"skill": str, "category": str}
        job_roles: Top job role matches from job_match_service

    Returns:
        dict with recommended path, phases, certifications, and gap analysis
    """
    skill_names_lower = {s["skill"].lower() for s in detected_skills}
    categories = {s["category"] for s in detected_skills}

    # ── Score each career path ────────────────────────────────────────────────
    path_scores: dict[str, float] = {name: 0.0 for name in CAREER_PATHS}

    # Score by trigger skill matches
    for name, path_def in CAREER_PATHS.items():
        trigger_matches = sum(1 for t in path_def["triggers"] if t in skill_names_lower)
        required = path_def["min_triggers"]
        if trigger_matches >= required:
            path_scores[name] += trigger_matches * 2.0

    # Boost by skill category affinity
    for category in categories:
        for path_name in CATEGORY_AFFINITY.get(category, []):
            if path_name in path_scores:
                path_scores[path_name] += 1.5

    # Boost by top job role matches
    top_roles = [jr["role"] for jr in job_roles[:3]] if job_roles else []
    for role_name in top_roles:
        role_lower = role_name.lower()
        for path_name in CAREER_PATHS:
            if any(word in role_lower for word in path_name.lower().split()):
                path_scores[path_name] += 3.0

    # Pick the best path
    best_path_name = max(path_scores, key=lambda k: path_scores[k]) if any(path_scores.values()) else "Full Stack Developer"
    if path_scores[best_path_name] == 0:
        best_path_name = "Full Stack Developer"  # sensible default

    best_path = CAREER_PATHS[best_path_name]

    # ── Determine current phase ───────────────────────────────────────────────
    current_phase = _detect_current_phase(skill_names_lower, best_path["phases"])

    # ── Gap analysis: what to learn next ─────────────────────────────────────
    next_phase_idx = current_phase  # 0-indexed, so current_phase IS the next index
    if next_phase_idx < len(best_path["phases"]):
        next_phase = best_path["phases"][next_phase_idx]
        skills_to_learn_now = [
            s for s in next_phase["skills_to_learn"]
            if s.lower() not in skill_names_lower
        ]
    else:
        next_phase = best_path["phases"][-1]
        skills_to_learn_now = []

    # ── Secondary recommendation ──────────────────────────────────────────────
    sorted_paths = sorted(path_scores.items(), key=lambda x: x[1], reverse=True)
    secondary = None
    for name, score in sorted_paths[1:]:
        if score > 0 and name != best_path_name:
            secondary = {"name": name, "icon": CAREER_PATHS[name]["icon"]}
            break

    # ── Completion percentage ─────────────────────────────────────────────────
    all_path_skills = []
    for phase in best_path["phases"]:
        all_path_skills.extend([s.lower() for s in phase["skills_to_learn"]])
    known_count = sum(1 for s in all_path_skills if s in skill_names_lower)
    completion_pct = round((known_count / len(all_path_skills)) * 100) if all_path_skills else 0

    return {
        "recommended_path": best_path_name,
        "icon": best_path["icon"],
        "timeline": best_path["timeline"],
        "avg_salary": best_path["avg_salary"],
        "demand": best_path["demand"],
        "completion_percentage": completion_pct,
        "current_phase": current_phase + 1,  # 1-indexed for UI
        "total_phases": len(best_path["phases"]),
        "phases": best_path["phases"],
        "certifications": best_path["certifications"],
        "skills_to_learn_next": skills_to_learn_now[:6],
        "next_phase_title": next_phase["title"] if next_phase else "",
        "secondary_recommendation": secondary,
    }


def _detect_current_phase(skill_names_lower: set, phases: list[dict]) -> int:
    """
    Determine how far along the candidate is in the career path (0 = just starting).
    Returns the index of the NEXT phase to focus on.
    """
    last_completed = -1
    for i, phase in enumerate(phases):
        phase_skills = [s.lower() for s in phase["skills_to_learn"]]
        known = sum(1 for s in phase_skills if s in skill_names_lower)
        coverage = known / len(phase_skills) if phase_skills else 0
        if coverage >= 0.4:  # 40% of a phase's skills = partially there
            last_completed = i

    return min(last_completed + 1, len(phases) - 1)
