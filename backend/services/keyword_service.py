"""
Keyword Analysis Service
Uses TF-IDF and Cosine Similarity to compare resume text against a job description
and identify missing keywords.
"""

import re
import nltk
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from nltk.corpus import stopwords

# Ensure NLTK data is available
try:
    STOP_WORDS = set(stopwords.words("english"))
except LookupError:
    nltk.download("stopwords")
    STOP_WORDS = set(stopwords.words("english"))


def preprocess_text(text: str) -> str:
    """Lowercase, remove punctuation, and strip stopwords."""
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    tokens = text.split()
    tokens = [t for t in tokens if t not in STOP_WORDS and len(t) > 2]
    return " ".join(tokens)


def extract_keywords_tfidf(text: str, top_n: int = 20) -> list[str]:
    """
    Extract top N keywords from text using TF-IDF on individual words.
    Returns a list of keyword strings.
    """
    processed = preprocess_text(text)
    if not processed.strip():
        return []

    vectorizer = TfidfVectorizer(max_features=top_n, ngram_range=(1, 2))
    try:
        tfidf_matrix = vectorizer.fit_transform([processed])
        feature_names = vectorizer.get_feature_names_out()
        scores = tfidf_matrix.toarray()[0]
        # Sort by score descending
        keyword_scores = sorted(
            zip(feature_names, scores), key=lambda x: x[1], reverse=True
        )
        return [kw for kw, score in keyword_scores if score > 0]
    except ValueError:
        return []


def find_missing_keywords(resume_text: str, job_description: str) -> dict:
    """
    Compare resume against a job description to find missing keywords.

    Returns:
        {
            "similarity_score": float (0-100),
            "missing_keywords": list[str],
            "matched_keywords": list[str],
            "job_keywords": list[str],
        }
    """
    if not job_description.strip():
        return {
            "similarity_score": 0,
            "missing_keywords": [],
            "matched_keywords": [],
            "job_keywords": [],
        }

    # Extract keywords from job description
    job_keywords = extract_keywords_tfidf(job_description, top_n=30)

    # Check which job keywords appear in the resume
    resume_lower = resume_text.lower()
    matched = []
    missing = []

    for kw in job_keywords:
        if kw.lower() in resume_lower:
            matched.append(kw)
        else:
            missing.append(kw)

    # Calculate cosine similarity between resume and JD
    similarity = _cosine_similarity(resume_text, job_description)

    return {
        "similarity_score": round(similarity * 100, 1),
        "missing_keywords": missing[:15],  # Top 15 missing
        "matched_keywords": matched[:15],
        "job_keywords": job_keywords[:20],
    }


def _cosine_similarity(text1: str, text2: str) -> float:
    """Calculate cosine similarity between two text documents."""
    processed1 = preprocess_text(text1)
    processed2 = preprocess_text(text2)

    if not processed1 or not processed2:
        return 0.0

    vectorizer = TfidfVectorizer()
    try:
        tfidf_matrix = vectorizer.fit_transform([processed1, processed2])
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])
        return float(similarity[0][0])
    except Exception:
        return 0.0


def get_resume_keywords(resume_text: str) -> list[str]:
    """Extract the top keywords from a resume for display purposes."""
    return extract_keywords_tfidf(resume_text, top_n=25)
