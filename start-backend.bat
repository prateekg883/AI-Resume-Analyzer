@echo off
title AI Resume Analyzer — Backend
echo.
echo  ==========================================
echo    AI Resume Analyzer — Flask Backend
echo  ==========================================
echo.
cd backend

if not exist venv (
    echo  Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate

echo  Installing dependencies...
pip install -r requirements.txt -q

echo  Downloading spaCy model...
python -m spacy download en_core_web_sm -q

echo  Downloading NLTK data...
python -c "import nltk; nltk.download('stopwords',quiet=True); nltk.download('punkt',quiet=True)"

echo.
echo  Starting Flask server on http://localhost:5000
echo  Press Ctrl+C to stop.
echo.
python app.py
