# AI Resume Analyzer — Project Pitch

**Team:** Prateek

---

## 100-Word Description

AI Resume Analyzer is an AI-powered career intelligence platform that transforms how job seekers optimize their career trajectory. Upload any resume (PDF or DOCX) and receive an instant 100-point ATS compatibility score, intelligent skill extraction across 200+ technologies, TF-IDF-based job role matching against 50+ roles, keyword gap analysis vs. real job descriptions, and a personalized phased career roadmap with learning resources, milestones, and certifications. Built with React, Flask, spaCy, and scikit-learn — no paid APIs, no external services. It adapts analysis for freshers vs. experienced professionals and provides actionable, prioritized improvement suggestions. Your career, guided by AI.

---

## 500-Word Description

In today's hyper-competitive job market, most resumes never reach a human recruiter. Over 99% of Fortune 500 companies use Applicant Tracking Systems (ATS) that automatically screen and reject candidates based on keyword matching, formatting, and section structure. The average job posting receives 250+ applications, yet candidates receive zero feedback on why they were filtered out.

**AI Resume Analyzer** solves this with an end-to-end AI-powered career intelligence platform that gives job seekers complete visibility into their resume's weaknesses and a clear path forward.

### What It Does

Upload a PDF or DOCX resume and AI Resume Analyzer performs 8 stages of analysis in under 30 seconds:

1. **Text Extraction** — pdfplumber and python-docx handle PDFs and Word documents, extracting structured text even from multi-column layouts
2. **Section Parsing** — multi-strategy NLP (spaCy NER + regex patterns) identifies all resume sections with synonym-aware detection
3. **Skill Detection** — matches against a curated database of 200+ skills across 15 categories (Frontend, Backend, AI/ML, Cloud, DevOps, Database, etc.)
4. **ATS Scoring** — a 4-category, 100-point scoring engine modeled after real ATS tools: Content (40pts), Sections (30pts), Skills (20pts), Formatting (10pts)
5. **Keyword Gap Analysis** — TF-IDF vectorization compares resume against any pasted job description, surfacing matched and missing keywords
6. **Job Role Matching** — cosine similarity against 50+ job role profiles ranks the best career fits
7. **Improvement Suggestions** — profile-type aware (fresher vs. experienced) prioritized recommendations
8. **Career Roadmap** — generates a personalized phased learning path with specific skills, resources, milestones, and certifications based on the candidate's detected skills

### The Innovation

Unlike expensive SaaS tools like Jobscan ($50/month) or Resume Worded, AI Resume Analyzer is completely free, open-source, and runs locally with zero external API dependencies. All AI processing happens server-side using scikit-learn and spaCy — making it accessible to students and early-career professionals in any region.

The career roadmap is particularly novel: it doesn't just score your resume — it shows you exactly what to learn next, in what order, with specific free resources and certifications, based on where you currently stand.

---

## Problem Statement

Job seekers lack feedback on why their resumes fail ATS screening. They don't know which skills are missing, which keywords matter for their target role, or what learning path to follow. Existing tools are expensive, require subscriptions, or provide surface-level advice without actionable next steps.

---

## Solution

AI Resume Analyzer provides instant, free, comprehensive resume intelligence with:
- ATS scoring with drill-down category analysis
- Skill gap identification
- Job role matching with fit levels
- Keyword comparison vs. job descriptions
- Phased career roadmap with real resources

---

## Innovation

- **Zero external AI API dependency** — all intelligence is built from NLP fundamentals
- **Profile-type awareness** — different scoring and suggestions for freshers vs. experienced
- **Phased career roadmap** — not just "learn Python", but a 4-phase structured path with milestones
- **Full-stack completeness** — production-grade code with auth, history, dark mode, and responsive design

---

## Future Scope

- LLM-powered cover letter generation
- AI interview question generator (HR, Technical, Behavioral)
- Resume Chat (conversational AI with context from uploaded resume)
- LinkedIn profile import
- Multi-language resume support
- Enterprise API for bulk screening

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18, Tailwind CSS 3 | Responsive UI with dark mode |
| Charts | Chart.js, react-chartjs-2 | ATS breakdown and skill charts |
| Backend | Python Flask 3.1 | REST API server |
| NLP | spaCy (en_core_web_sm) | Named entity recognition |
| ML | scikit-learn | TF-IDF, cosine similarity |
| Parsing | pdfplumber, python-docx | Document text extraction |
| Auth | Flask-JWT-Extended, bcrypt | Secure authentication |
| Database | JSON file store | Zero-dependency, portable |
| Deployment | gunicorn | Production WSGI server |

---

## Architecture

```
User Browser (React)
     │
     ▼
React Frontend (Port 3000)
     │  REST API calls via Axios
     ▼
Flask Backend (Port 5000)
     ├── Auth Routes     (/api/auth/*)
     ├── Upload Route    (/api/upload)
     └── Analysis Routes (/api/analyze, /api/results/*, ...)
              │
              ├── Parser Service    (pdfplumber + spaCy)
              ├── Skill Service     (200+ skill database)
              ├── ATS Service       (4-category scoring)
              ├── Keyword Service   (TF-IDF + cosine)
              ├── Job Match Service (cosine similarity)
              ├── Suggestion Service (rule-based + profile-aware)
              └── Roadmap Service   (6 career paths × 4 phases)
                       │
                       ▼
              JSON File Database
              (backend/data/*.json)
```

---

## Impact

- Helps students and freshers optimize resumes before applying
- Provides transparent ATS scoring with actionable drill-down
- Offers structured career guidance that paid tools charge $50+/month for — free
- Applicable to any job seeker regardless of region, budget, or experience level

---

## Demo Script (60-second)

1. "Open the app — this is AI Resume Analyzer, an AI career intelligence platform"
2. Click **Analyze Resume** → drag and drop a PDF resume
3. Optionally paste a job description
4. Click **Analyze** → watch the analyzing overlay
5. On results: "Here's the ATS score — 72 out of 100, with drill-down per category"
6. Switch to Skills tab: "23 skills detected across 5 categories"
7. Switch to Roadmap tab: "Based on these skills, AI recommends the Full Stack Developer path — here are 4 phases with specific resources and certifications"
8. "This replaces a $50/month Jobscan subscription — built entirely with open-source NLP"

---

## Presentation Outline

1. **Hook** (30s) — "99% of resumes are filtered before a human reads them"
2. **Problem** (1min) — ATS filtering, no feedback, expensive tools
3. **Demo** (3min) — Live upload → analysis → roadmap walkthrough
4. **Technical depth** (1min) — spaCy + TF-IDF + cosine similarity, no paid APIs
5. **Innovation** (30s) — Career roadmap, profile-type awareness, zero cost
6. **Future scope** (30s) — LLM chat, cover letter, interview prep
7. **Closing** — "AI Resume Analyzer: your AI co-pilot for the job search"
