/**
 * Job Role Matching Cards Component
 * Displays matched job roles with match percentage and skill breakdown.
 */

import React from "react";

const FIT_COLORS = {
  "Excellent Fit": {
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    bar: "bg-emerald-500",
    border: "border-emerald-200 dark:border-emerald-800",
  },
  "Good Fit": {
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    bar: "bg-blue-500",
    border: "border-blue-200 dark:border-blue-800",
  },
  "Moderate Fit": {
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    bar: "bg-amber-500",
    border: "border-amber-200 dark:border-amber-800",
  },
  "Low Fit": {
    badge: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    bar: "bg-gray-400",
    border: "border-gray-200 dark:border-gray-700",
  },
};

const ROLE_ICONS = {
  "Frontend Developer": "🎨",
  "Backend Developer": "⚙️",
  "Full Stack Developer": "🔧",
  "Python Developer": "🐍",
  "Data Scientist": "📊",
  "Data Analyst": "📈",
  "Machine Learning Engineer": "🤖",
  "DevOps Engineer": "🚀",
  "Cloud Engineer": "☁️",
  "Mobile Developer": "📱",
  "Database Administrator": "🗄️",
  "AI Engineer": "🧠",
  "Software Engineer": "💻",
  "React Developer": "⚛️",
  "Node.js Developer": "🟢",
  "Java Developer": "☕",
  "Data Engineer": "🔄",
  "NLP Engineer": "💬",
};

export default function JobRoleCards({ jobRoles }) {
  if (!jobRoles || jobRoles.length === 0) {
    return (
      <div className="card">
        <h2 className="section-title mb-4">Job Role Matches</h2>
        <p className="text-gray-500 dark:text-dark-muted text-sm">No job roles matched.</p>
      </div>
    );
  }

  return (
    <div className="card animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="section-title">Best Matching Job Roles</h2>
        <span className="text-sm text-gray-500 dark:text-dark-muted">
          Top {jobRoles.length} matches
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {jobRoles.map((role, idx) => {
          const fitConfig = FIT_COLORS[role.fit_level] || FIT_COLORS["Low Fit"];
          const icon = ROLE_ICONS[role.role] || "💼";

          return (
            <div
              key={idx}
              className={`p-4 rounded-xl border bg-white dark:bg-dark-bg transition-all hover:shadow-md
                          ${fitConfig.border} animate-slide-up`}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{icon}</span>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight">
                      {role.role}
                    </h3>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${fitConfig.badge}`}
                    >
                      {role.fit_level}
                    </span>
                  </div>
                </div>
                <span className="text-lg font-bold text-gray-900 dark:text-white flex-shrink-0">
                  {role.match_percentage}%
                </span>
              </div>

              {/* Match Bar */}
              <div className="h-1.5 bg-gray-100 dark:bg-dark-border rounded-full mb-3 overflow-hidden">
                <div
                  className={`h-full ${fitConfig.bar} rounded-full progress-bar`}
                  style={{ width: `${role.match_percentage}%` }}
                />
              </div>

              {/* Description */}
              <p className="text-xs text-gray-500 dark:text-dark-muted mb-3 leading-relaxed">
                {role.description}
              </p>

              {/* Matched Skills */}
              {role.matched_skills?.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs font-medium text-gray-500 dark:text-dark-muted mb-1">
                    ✅ Matched ({role.matched_skills.length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {role.matched_skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300 rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                    {role.matched_skills.length > 4 && (
                      <span className="text-xs text-gray-400">+{role.matched_skills.length - 4}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Missing Skills */}
              {role.missing_skills?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-dark-muted mb-1">
                    ❌ Missing ({role.missing_skills.length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {role.missing_skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="text-xs px-2 py-0.5 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-300 rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
