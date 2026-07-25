# 🚀 AI Resume Analyzer

**AI Powered Career Intelligence Platform**

[![License: MIT](https://img.shields.io/badge/License-MIT-violet.svg)](https://opensource.org/licenses/MIT)
[![Python](https://img.shields.io/badge/Python-3.8%2B-blue.svg)](https://python.org)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://reactjs.org)
[![Flask](https://img.shields.io/badge/Flask-3.1-black.svg)](https://flask.palletsprojects.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-38BDF8.svg)](https://tailwindcss.com)
](#)

---

## 📌 Problem Statement

Job seekers submit resumes that never pass Applicant Tracking Systems (ATS) — the software used by 99% of Fortune 500 companies — before a human ever reads them. Candidates lack visibility into *why* their resume gets rejected, which skills they're missing, and which career path to pursue.

## 💡 Solution

AI Resume Analyzer is a full-stack web application that analyzes resumes using NLP and machine learning, providing:

- An instant ATS compatibility score (0–100)
- Skill extraction and categorization
- Job role matching via TF-IDF cosine similarity
- Keyword gap analysis vs. any job description
- A personalized career roadmap with phases, resources, and certifications
- Actionable improvement suggestions tailored to fresher or experienced profiles

No paid API keys. No external AI services. Fully self-contained.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📊 **ATS Score Engine** | 100-point scoring across Content, Sections, Skills, and Formatting |
| 🔍 **Skill Intelligence** | Detects 200+ technical and soft skills across 15+ domains |
| 🎯 **Job Role Matching** | TF-IDF cosine similarity against 50+ job roles |
| 🔑 **Keyword Gap Analysis** | Compare resume against any job description |
| 🗺️ **Career Roadmap** | Phased learning path with resources, milestones, and certifications |
| 💡 **AI Suggestions** | Prioritized improvement tips, profile-type aware (fresher vs experienced) |
| 🔐 **Authentication** | JWT-based signup/login with analysis history |
| 🌙 **Dark / Light Mode** | Full dark mode with system preference detection |
| 📥 **Report Download** | Export analysis as a text report |
| 📱 **Responsive Design** | Mobile, tablet, and desktop ready |

---

## 🏗️ Architecture

```
AI Resume Analyzer
├── Frontend (React + Tailwind CSS)
│   ├── Dashboard — hero, stats, recent analyses
│   ├── Upload — drag-and-drop with job description input
│   ├── Results — 6-tab analysis view (Overview, Skills, Keywords, Suggestions, Jobs, Roadmap)
│   └── History — all past analyses for authenticated users
│
└── Backend (Python Flask)
    ├── Parser Service — pdfplumber + python-docx text extraction + section parsing
    ├── Skill Service — 200+ skill dictionary with category mapping
    ├── ATS Service — 4-category ATS scoring engine
    ├── Keyword Service — TF-IDF keyword extraction + job description comparison
    ├── Job Match Service — cosine similarity job role matching
    ├── Suggestion Service — profile-aware improvement recommendations
    ├── Roadmap Service — 6 career paths with phases, resources, certifications
    └── Auth Service — bcrypt password hashing + JWT tokens
```

---

## 📁 Folder Structure

```
ai-resume-analyzer/
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── ATSScoreChart.js      # Doughnut chart + drill-down score breakdown
│   │   │   ├── CareerRoadmap.js      # Phased career path with resources
│   │   │   ├── JobRoleCards.js       # Matched job roles with fit levels
│   │   │   ├── KeywordAnalysis.js    # Keyword match vs job description
│   │   │   ├── LoadingSpinner.js     # Skeleton loaders and overlay
│   │   │   ├── ResumePreview.js      # Resume text preview panel
│   │   │   ├── Sidebar.js            # Responsive nav sidebar
│   │   │   ├── SkillsSection.js      # Skills by category + bar chart
│   │   │   └── SuggestionsPanel.js   # Filterable suggestions list
│   │   ├── context/
│   │   │   ├── AuthContext.js        # Global auth state + JWT management
│   │   │   └── ThemeContext.js       # Dark/light mode management
│   │   ├── pages/
│   │   │   ├── DashboardPage.js      # Home / hero page
│   │   │   ├── HistoryPage.js        # Analysis history
│   │   │   ├── LoginPage.js          # Sign in / sign up
│   │   │   ├── ResultsPage.js        # Full analysis results (6 tabs)
│   │   │   └── UploadPage.js         # Resume upload + job description
│   │   ├── services/
│   │   │   └── api.js                # Axios instance + all API calls
│   │   ├── App.js
│   │   ├── index.css                 # Tailwind + custom components
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
│
├── backend/
│   ├── app.py                        # Flask application factory
│   ├── routes/
│   │   ├── auth_routes.py            # /api/auth/*
│   │   ├── resume_routes.py          # /api/upload, /api/history
│   │   └── analysis_routes.py        # /api/analyze, /api/results, /api/job-match
│   ├── services/
│   │   ├── ats_service.py            # ATS scoring engine
│   │   ├── auth_service.py           # User auth (bcrypt + JWT)
│   │   ├── job_match_service.py      # TF-IDF job role matching
│   │   ├── keyword_service.py        # Keyword extraction + gap analysis
│   │   ├── parser_service.py         # Resume section parsing + NLP
│   │   ├── roadmap_service.py        # Career roadmap generation
│   │   ├── skill_service.py          # Skill detection + categorization
│   │   └── suggestion_service.py     # Improvement suggestions
│   ├── models/
│   │   ├── analysis_model.py         # Analysis CRUD
│   │   ├── db.py                     # JSON file-based database (no external DB needed)
│   │   └── user_model.py             # User CRUD
│   ├── utils/
│   │   ├── file_utils.py             # File validation, saving, text extraction
│   │   └── response_utils.py         # Standardized JSON responses
│   ├── data/                         # JSON database files (gitignored in production)
│   ├── uploads/                      # Resume file storage
│   └── requirements.txt
│
├── dataset/
│   ├── job_roles.csv                 # 50+ job roles with required skills
│   └── skills.csv                    # 200+ skills with categories
│
├── START.bat                         # One-click Windows launcher
├── STOP.bat                          # Stop all servers
├── .gitignore
└── README.md
```

---

## ⚡ Getting Started

### Prerequisites

- **Python** 3.8 or higher
- **Node.js** 16 or higher
- No database setup needed — uses built-in JSON storage

### Quick Start (Windows)

```bat
# Just double-click START.bat
# It handles venv creation, package installation, and server startup automatically
```

### Manual Setup

#### Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Download NLP models
python -m spacy download en_core_web_sm
python -c "import nltk; nltk.download('stopwords'); nltk.download('punkt')"

# Create environment file
copy .env.example .env        # Windows
# cp .env.example .env        # Mac/Linux

# Start the backend
python app.py
```

#### Frontend

```bash
cd frontend
npm install
npm start
```

The app runs at **http://localhost:3000**  
The API runs at **http://localhost:5000**

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | No | Create account |
| `POST` | `/api/auth/login` | No | Login, get JWT |
| `GET`  | `/api/auth/me` | JWT | Get current user |
| `POST` | `/api/upload` | Optional | Upload resume file |
| `POST` | `/api/analyze` | No | Run full AI analysis |
| `GET`  | `/api/results/:id` | No | Get analysis results |
| `POST` | `/api/job-match` | No | Match job roles |
| `GET`  | `/api/suggestions/:id` | No | Get suggestions |
| `GET`  | `/api/history` | JWT | Analysis history |
| `GET`  | `/api/health` | No | Health check |

---

## 🔧 Environment Variables

Create `backend/.env` from the example:

```env
JWT_SECRET_KEY=your-super-secret-key-change-this-in-production
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=16777216
FLASK_ENV=development
FLASK_DEBUG=True
```

> **Note:** This project uses a flat JSON file database (`backend/data/`). No MongoDB, PostgreSQL, or any external database is required.

---

## 🚀 Deployment

### Backend (Render / Railway)

1. Set `FLASK_ENV=production` and a strong `JWT_SECRET_KEY` as environment variables
2. Use `gunicorn app:create_app()` as the start command
3. The `gunicorn` dependency is already in `requirements.txt`

### Frontend (Vercel / Netlify)

1. Set `REACT_APP_API_URL=https://your-backend-url.com/api` as an environment variable
2. Build command: `npm run build`
3. Publish directory: `build`

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS 3, Chart.js, Axios, React Router 6 |
| Backend | Python 3.8+, Flask 3.1, Flask-JWT-Extended, Flask-CORS |
| NLP / AI | spaCy, scikit-learn (TF-IDF + Cosine Similarity), NLTK |
| File Parsing | pdfplumber, python-docx |
| Auth | bcrypt, JWT |
| Database | JSON file store (zero-dependency, portable) |
| Deployment | gunicorn (backend), CRA build (frontend) |

---

## 🔮 Future Scope

- [ ] AI Cover Letter Generator (LLM integration)
- [ ] Resume vs. Job Description visual comparison
- [ ] AI Interview Question Generator
- [ ] Resume Chat (conversational AI with uploaded resume)
- [ ] Multi-language resume support
- [ ] PostgreSQL / MongoDB migration for scale
- [ ] Resume PDF export with branding

---

## 👥 Contributors

- **Prateek** — Full-stack development, AI/NLP engineering, UI/UX design

---

## 📄 License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.

---




---


