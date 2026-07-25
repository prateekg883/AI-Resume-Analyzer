/**
 * Keyword Analysis Component
 * Shows matched vs missing keywords when a job description is provided.
 * Also displays resume's top keywords.
 */

import React from "react";

export default function KeywordAnalysis({ keywordAnalysis, resumeKeywords }) {
  const { similarity_score, missing_keywords, matched_keywords } = keywordAnalysis || {};
  const hasJobDesc = matched_keywords?.length > 0 || missing_keywords?.length > 0;

  return (
    <div className="card animate-fade-in">
      <h2 className="section-title mb-5">Keyword Analysis</h2>

      {/* Resume Keywords */}
      {resumeKeywords?.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-dark-muted mb-3">
            📝 Top Resume Keywords
          </h3>
          <div className="flex flex-wrap gap-2">
            {resumeKeywords.slice(0, 20).map((kw, i) => (
              <span
                key={i}
                className="px-3 py-1 bg-gray-100 dark:bg-dark-border text-gray-700 dark:text-dark-text
                           text-xs font-medium rounded-full"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Job Description Comparison */}
      {hasJobDesc ? (
        <>
          {/* Similarity Score */}
          <div className="mb-5 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-primary-700 dark:text-primary-300">
                Resume ↔ Job Description Match
              </span>
              <span className="text-xl font-bold text-primary-700 dark:text-primary-300">
                {similarity_score}%
              </span>
            </div>
            <div className="h-2 bg-primary-100 dark:bg-primary-900/40 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 rounded-full progress-bar"
                style={{ width: `${similarity_score}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Matched Keywords */}
            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-900">
              <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-300 mb-3">
                ✅ Matched Keywords ({matched_keywords?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {matched_keywords?.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300
                               text-xs font-medium rounded-full"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Missing Keywords */}
            <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900">
              <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-3">
                ❌ Missing Keywords ({missing_keywords?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {missing_keywords?.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400
                               text-xs font-medium rounded-full"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="p-4 bg-gray-50 dark:bg-dark-border rounded-xl text-center">
          <p className="text-sm text-gray-500 dark:text-dark-muted">
            💼 Paste a job description during analysis to see keyword matching results.
          </p>
        </div>
      )}
    </div>
  );
}
