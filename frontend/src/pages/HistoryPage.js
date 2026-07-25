/**
 * History Page — AI Resume Analyzer
 * Shows all past resume analyses for the authenticated user.
 */

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { resumeAPI } from "../services/api";
import { LoadingSpinner } from "../components/LoadingSpinner";
import toast from "react-hot-toast";

function scoreMeta(score) {
  if (score == null) return { color: "text-gray-400", bg: "bg-gray-100 dark:bg-dark-border", grade: "—" };
  if (score >= 85) return { color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-900/20", grade: "A" };
  if (score >= 70) return { color: "text-blue-600 dark:text-blue-400",    bg: "bg-blue-50 dark:bg-blue-900/20",    grade: "B" };
  if (score >= 55) return { color: "text-amber-600 dark:text-amber-400",  bg: "bg-amber-50 dark:bg-amber-900/20",  grade: "C" };
  if (score >= 40) return { color: "text-orange-600 dark:text-orange-400",bg: "bg-orange-50 dark:bg-orange-900/20",grade: "D" };
  return { color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-900/20", grade: "F" };
}

function statusBadge(status) {
  switch (status) {
    case "completed": return "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400";
    case "failed":    return "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400";
    case "processing":return "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400";
    default:          return "bg-gray-100 text-gray-500 dark:bg-dark-border dark:text-dark-muted";
  }
}

export default function HistoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchHistory();
  }, [user, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await resumeAPI.getHistory();
      setHistory(res.data.data.history || []);
    } catch {
      toast.error("Failed to load history. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analysis History</h1>
          <p className="text-sm text-gray-500 dark:text-dark-muted mt-1">
            All your past resume analyses
          </p>
        </div>
        <Link to="/upload" className="btn-primary text-sm">
          + New Analysis
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" text="Loading history…" />
        </div>
      ) : history.length === 0 ? (
        /* Empty state */
        <div className="card text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-dark-border flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">📋</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No analyses yet
          </h3>
          <p className="text-gray-500 dark:text-dark-muted text-sm mb-6 max-w-sm mx-auto">
            Upload your first resume to start tracking your progress and improving your ATS score over time.
          </p>
          <Link to="/upload" className="btn-primary inline-block">
            Analyze My Resume
          </Link>
        </div>
      ) : (
        <>
          {/* Count */}
          <p className="text-sm text-gray-500 dark:text-dark-muted mb-4">
            {history.length} {history.length === 1 ? "analysis" : "analyses"} total
          </p>

          {/* List */}
          <div className="space-y-3" role="list" aria-label="Analysis history">
            {history.map((item, idx) => {
              const meta = scoreMeta(item.ats_score);
              return (
                <Link
                  key={item.id}
                  to={`/results/${item.id}`}
                  role="listitem"
                  className="card flex items-center gap-4 hover:shadow-card-hover
                             transition-all hover:-translate-y-0.5 group"
                  aria-label={`Analysis ${idx + 1}: ${item.filename}, ATS score ${item.ats_score ?? "pending"}`}
                >
                  {/* Index */}
                  <div className="w-8 h-8 bg-gray-100 dark:bg-dark-border rounded-lg
                                  flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-gray-500 dark:text-dark-muted">
                      {idx + 1}
                    </span>
                  </div>

                  {/* File icon */}
                  <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 rounded-xl
                                  flex items-center justify-center flex-shrink-0">
                    <span className="text-xl" aria-hidden="true">
                      {item.filename?.endsWith(".pdf") ? "📕" : "📘"}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm truncate
                                  group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {item.filename}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-dark-muted mt-0.5">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString("en-US", {
                            month: "short", day: "numeric", year: "numeric",
                            hour: "numeric", minute: "2-digit",
                          })
                        : "Unknown date"}
                    </p>
                  </div>

                  {/* Status badge */}
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 ${statusBadge(item.status)}`}>
                    {item.status}
                  </span>

                  {/* ATS Score */}
                  {item.ats_score != null ? (
                    <div className={`flex-shrink-0 w-14 h-14 rounded-xl flex flex-col
                                    items-center justify-center ${meta.bg}`}>
                      <span className={`text-lg font-bold leading-none ${meta.color}`}>
                        {Math.round(item.ats_score)}
                      </span>
                      <span className={`text-xs font-semibold ${meta.color}`}>
                        {meta.grade}
                      </span>
                    </div>
                  ) : (
                    <div className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center
                                    justify-center bg-gray-50 dark:bg-dark-border">
                      <span className="text-xs text-gray-400">—</span>
                    </div>
                  )}

                  <span className="text-gray-300 dark:text-dark-border
                                   group-hover:text-primary-400 transition-colors" aria-hidden="true">
                    →
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
