/**
 * DashboardPage — AI Resume Analyzer
 * Hero landing + recent analyses + features showcase.
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { resumeAPI } from "../services/api";

const FEATURES = [
  {
    icon: "📊",
    title: "ATS Score Engine",
    desc: "100-point compatibility scoring that mirrors real ATS systems like Jobscan and Resume Worded.",
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50 dark:bg-violet-900/20",
  },
  {
    icon: "🔍",
    title: "Skill Intelligence",
    desc: "Detects 200+ technical and soft skills with category mapping across 15+ domains.",
    color: "from-blue-500 to-cyan-600",
    bg: "bg-blue-50 dark:bg-blue-900/20",
  },
  {
    icon: "🗺️",
    title: "Career Roadmap",
    desc: "Personalized learning path with phases, certifications, and resources based on your skills.",
    color: "from-emerald-500 to-teal-600",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
  },
  {
    icon: "🎯",
    title: "Job Role Matching",
    desc: "AI-powered cosine similarity to match your profile against 50+ job roles instantly.",
    color: "from-orange-500 to-amber-600",
    bg: "bg-orange-50 dark:bg-orange-900/20",
  },
  {
    icon: "🔑",
    title: "Keyword Gap Analysis",
    desc: "Compare your resume against any job description — see matched and missing keywords.",
    color: "from-pink-500 to-rose-600",
    bg: "bg-pink-50 dark:bg-pink-900/20",
  },
  {
    icon: "💡",
    title: "AI Suggestions",
    desc: "Prioritized, actionable improvement tips tailored to your profile type (fresher vs experienced).",
    color: "from-indigo-500 to-violet-600",
    bg: "bg-indigo-50 dark:bg-indigo-900/20",
  },
];

const STATS = [
  { value: "100", suffix: "pt", label: "ATS Scoring System" },
  { value: "200", suffix: "+", label: "Skills Detected" },
  { value: "50", suffix: "+", label: "Job Roles Matched" },
  { value: "6", suffix: "", label: "Career Paths Mapped" },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Upload Resume", desc: "Drag & drop your PDF or DOCX resume. Optionally paste a job description.", icon: "📤" },
  { step: "02", title: "AI Analysis", desc: "Our engine scores ATS compatibility, extracts skills, and matches job roles in seconds.", icon: "🤖" },
  { step: "03", title: "Get Insights", desc: "View your score, skill gaps, keyword analysis, and a personalized career roadmap.", icon: "🗺️" },
];

function getScoreColor(score) {
  if (score >= 80) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 60) return "text-blue-600 dark:text-blue-400";
  if (score >= 40) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

function getScoreBg(score) {
  if (score >= 80) return "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/40";
  if (score >= 60) return "bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/40";
  if (score >= 40) return "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/40";
  return "bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/40";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (user) fetchHistory();
  }, [user]);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const res = await resumeAPI.getHistory();
      setHistory(res.data.data.history || []);
    } catch {
      // History is optional; silently ignore
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl mb-8">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-700 via-primary-600 to-violet-700" />
        <div className="absolute inset-0 bg-grid-pattern opacity-20" />
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/5 rounded-full blur-2xl" />
        <div className="absolute -left-10 bottom-0 w-60 h-60 bg-accent-cyan/10 rounded-full blur-3xl" />

        <div className="relative z-10 p-8 md:p-10">
          <div className="flex items-center gap-2 mb-4">
            <span className="glow-chip">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse" />
              AI-Powered • Real-Time • Free
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 leading-tight">
            {user ? (
              <>Welcome back, <span className="text-primary-200">{user.name.split(" ")[0]}</span>!</>
            ) : (
              <>Supercharge Your Career with <span className="text-primary-200">AI Intelligence</span></>
            )}
          </h1>

          <p className="text-primary-100/90 text-base mb-7 max-w-xl leading-relaxed">
            Get an instant ATS score, skill analysis, job matching, and a personalized
            career roadmap — all in under 30 seconds.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold
                         px-6 py-3 rounded-xl hover:bg-primary-50 transition-all shadow-lg
                         hover:shadow-xl active:scale-95 text-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Analyze My Resume
            </Link>
            {!user && (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 border border-white/30 text-white font-medium
                           px-5 py-3 rounded-xl hover:bg-white/10 transition-all text-sm backdrop-blur-sm"
              >
                Create Free Account →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ── Stats Row ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {STATS.map((stat) => (
          <div key={stat.label} className="card text-center py-4">
            <p className="text-2xl font-bold gradient-text">
              {stat.value}<span className="text-lg">{stat.suffix}</span>
            </p>
            <p className="text-xs text-gray-500 dark:text-dark-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ── Recent Analyses (logged-in users) ───────────────────────────────── */}
      {user && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Analyses</h2>
            <Link
              to="/history"
              className="text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline flex items-center gap-1"
            >
              View all
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {loadingHistory ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-24 rounded-2xl" />
              ))}
            </div>
          ) : history.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {history.slice(0, 3).map((item) => (
                <Link
                  key={item.id}
                  to={`/results/${item.id}`}
                  className="card-hover group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {item.filename}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-dark-muted mt-1">
                        {item.created_at ? new Date(item.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""}
                      </p>
                    </div>
                    {item.ats_score !== null && item.ats_score !== undefined && (
                      <div className={`flex-shrink-0 w-12 h-12 rounded-xl border flex items-center justify-center ${getScoreBg(item.ats_score)}`}>
                        <span className={`text-base font-bold ${getScoreColor(item.ats_score)}`}>
                          {Math.round(item.ats_score)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      item.status === "completed"
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
                        : "bg-gray-100 text-gray-500 dark:bg-dark-border dark:text-dark-muted"
                    }`}>
                      {item.status}
                    </span>
                    <svg className="w-4 h-4 text-gray-300 group-hover:text-primary-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card text-center py-10">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-dark-border flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-gray-500 dark:text-dark-muted text-sm mb-4">
                No analyses yet. Upload your first resume to get started!
              </p>
              <Link to="/upload" className="btn-primary text-sm">
                Analyze My Resume
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ── Features Grid ───────────────────────────────────────────────────── */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">What AI Resume Analyzer Analyzes</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="card group hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200">
              <div className={`w-11 h-11 rounded-xl ${feature.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                <span className="text-2xl">{feature.icon}</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1.5 text-sm">{feature.title}</h3>
              <p className="text-sm text-gray-500 dark:text-dark-muted leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── How it Works ────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">How It Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="card relative overflow-hidden group hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200">
              <div className="absolute top-4 right-4 text-5xl font-black text-gray-100 dark:text-dark-border select-none">
                {item.step}
              </div>
              <span className="text-3xl block mb-3">{item.icon}</span>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1 text-sm">{item.title}</h3>
              <p className="text-sm text-gray-500 dark:text-dark-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── CTA for guests ───────────────────────────────────────────────────── */}
      {!user && (
        <div className="card-gradient border p-8 text-center rounded-3xl">
          <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
            Save & Track Your Progress
          </h3>
          <p className="text-sm text-gray-500 dark:text-dark-muted mb-5 max-w-md mx-auto">
            Create a free account to save your analysis history, track score improvements, and compare multiple resumes.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link to="/login" className="btn-primary text-sm">
              Create Free Account
            </Link>
            <Link to="/upload" className="btn-secondary text-sm">
              Try Without Account
            </Link>
          </div>
        </div>
      )}

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <p className="text-center text-xs text-gray-300 dark:text-gray-700 mt-8 pb-2 select-none">
        © 2026 Made by Prateek
      </p>
    </div>
  );
}
