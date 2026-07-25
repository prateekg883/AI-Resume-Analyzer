/**
 * CareerRoadmap Component — AI Resume Analyzer
 * Displays the AI-generated personalized career roadmap with phases,
 * certifications, skill gaps, and learning resources.
 */

import React, { useState } from "react";

const DEMAND_COLOR = {
  "Explosive": "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
  "Very High":  "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
  "High":       "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  "Moderate":   "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
};
const RESOURCE_TYPE_COLOR = {
  free:      "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
  "free audit": "bg-teal-50 text-teal-700 dark:bg-teal-900/20 dark:text-teal-400",
  paid:      "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400",
};

function PhaseCard({ phase, isCurrent, isCompleted }) {
  const [open, setOpen] = useState(isCurrent);

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 overflow-hidden
        ${isCurrent
          ? "border-violet-300 dark:border-violet-700 shadow-md"
          : isCompleted
          ? "border-emerald-200 dark:border-emerald-900"
          : "border-gray-100 dark:border-dark-border"}`}
    >
      {/* Phase header */}
      <button
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-4 px-5 py-4 text-left transition-colors
          ${isCurrent
            ? "bg-violet-50 dark:bg-violet-900/20"
            : isCompleted
            ? "bg-emerald-50 dark:bg-emerald-900/10"
            : "bg-gray-50 dark:bg-dark-border"}`}
      >
        {/* Phase number / status icon */}
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm
            ${isCurrent
              ? "bg-violet-600 text-white"
              : isCompleted
              ? "bg-emerald-500 text-white"
              : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"}`}
        >
          {isCompleted ? "✓" : phase.phase}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900 dark:text-white text-sm">
              Phase {phase.phase}: {phase.title}
            </span>
            {isCurrent && (
              <span className="text-xs bg-violet-600 text-white px-2 py-0.5 rounded-full font-semibold">
                Current
              </span>
            )}
            {isCompleted && (
              <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded-full font-semibold">
                Completed
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-dark-muted mt-0.5">⏱ {phase.duration}</p>
        </div>

        <span className="text-gray-400 text-xs flex-shrink-0">{open ? "▲" : "▼"}</span>
      </button>

      {/* Phase details */}
      {open && (
        <div className="px-5 py-4 bg-white dark:bg-dark-card space-y-4">
          {/* Skills to learn */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-dark-muted uppercase tracking-wider mb-2">
              Skills to Learn
            </p>
            <div className="flex flex-wrap gap-1.5">
              {phase.skills_to_learn?.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-300
                             text-xs font-medium rounded-full border border-violet-100 dark:border-violet-900/50"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Resources */}
          {phase.resources?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-dark-muted uppercase tracking-wider mb-2">
                Learning Resources
              </p>
              <div className="space-y-1.5">
                {phase.resources.map((res, i) => (
                  <a
                    key={i}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-50 dark:bg-dark-border
                               hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
                  >
                    <span className="text-sm">📚</span>
                    <span className="flex-1 text-sm text-gray-700 dark:text-dark-text group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors truncate">
                      {res.title}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0
                        ${RESOURCE_TYPE_COLOR[res.type] || RESOURCE_TYPE_COLOR.paid}`}
                    >
                      {res.type}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Milestone */}
          {phase.milestone && (
            <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/30">
              <span className="text-base">🎯</span>
              <div>
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-0.5">Milestone</p>
                <p className="text-sm text-amber-800 dark:text-amber-300">{phase.milestone}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CareerRoadmap({ roadmap }) {
  if (!roadmap || !roadmap.recommended_path) {
    return (
      <div className="card text-center py-12">
        <span className="text-4xl block mb-3">🗺️</span>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Career Roadmap Not Available
        </h3>
        <p className="text-sm text-gray-500 dark:text-dark-muted">
          Upload and analyze a resume to generate your personalized career roadmap.
        </p>
      </div>
    );
  }

  const {
    recommended_path,
    icon,
    timeline,
    avg_salary,
    demand,
    completion_percentage,
    current_phase,
    total_phases,
    phases = [],
    certifications = [],
    skills_to_learn_next = [],
    next_phase_title,
    secondary_recommendation,
  } = roadmap;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero card */}
      <div className="card bg-gradient-to-br from-violet-600 to-purple-700 border-0 text-white overflow-hidden relative">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/5 rounded-full" />
        <div className="absolute -left-5 bottom-0 w-32 h-32 bg-white/5 rounded-full" />
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-violet-200 text-xs font-semibold uppercase tracking-widest mb-1">
                Recommended Career Path
              </p>
              <h2 className="text-2xl font-bold mb-1">
                {icon} {recommended_path}
              </h2>
              <div className="flex items-center gap-3 flex-wrap mt-2">
                <span className="text-sm bg-white/15 px-3 py-1 rounded-full">⏱ {timeline}</span>
                <span className="text-sm bg-white/15 px-3 py-1 rounded-full">💰 {avg_salary}</span>
                {demand && (
                  <span className={`text-sm px-3 py-1 rounded-full ${DEMAND_COLOR[demand] || "bg-white/15 text-white"}`}>
                    🔥 {demand} Demand
                  </span>
                )}
              </div>
            </div>

            {/* Completion ring */}
            <div className="text-center flex-shrink-0">
              <div className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center relative bg-white/10">
                <span className="text-2xl font-bold">{completion_percentage}%</span>
              </div>
              <p className="text-xs text-violet-200 mt-1">Complete</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-violet-200 mb-1">
              <span>Phase {current_phase} of {total_phases}</span>
              <span>{next_phase_title ? `Next: ${next_phase_title}` : "All phases covered!"}</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-700"
                style={{ width: `${completion_percentage}%` }}
              />
            </div>
          </div>

          {secondary_recommendation && (
            <p className="mt-3 text-xs text-violet-200">
              Also consider: {secondary_recommendation.icon} <strong>{secondary_recommendation.name}</strong>
            </p>
          )}
        </div>
      </div>

      {/* Next skills to learn */}
      {skills_to_learn_next?.length > 0 && (
        <div className="card">
          <h3 className="section-title mb-4">🚀 Learn Next</h3>
          <p className="text-sm text-gray-500 dark:text-dark-muted mb-3">
            Focus on these skills to advance to the next phase:
          </p>
          <div className="flex flex-wrap gap-2">
            {skills_to_learn_next.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20
                           text-violet-700 dark:text-violet-300 text-sm font-medium rounded-full
                           border border-violet-200 dark:border-violet-800"
              >
                + {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Phases */}
      <div className="card">
        <h3 className="section-title mb-4">📍 Learning Path Phases</h3>
        <div className="space-y-3">
          {phases.map((phase) => (
            <PhaseCard
              key={phase.phase}
              phase={phase}
              isCurrent={phase.phase === current_phase}
              isCompleted={phase.phase < current_phase}
            />
          ))}
        </div>
      </div>

      {/* Certifications */}
      {certifications?.length > 0 && (
        <div className="card">
          <h3 className="section-title mb-4">🏆 Recommended Certifications</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {certifications.map((cert, i) => (
              <a
                key={i}
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 dark:border-dark-border
                           bg-gray-50 dark:bg-dark-border hover:border-violet-300 dark:hover:border-violet-700
                           hover:bg-violet-50 dark:hover:bg-violet-900/10 transition-all group"
              >
                <span className="text-2xl flex-shrink-0">🎓</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors leading-tight">
                    {cert.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-dark-muted mt-0.5">{cert.provider}</p>
                </div>
                <span className="text-gray-300 dark:text-gray-600 group-hover:text-violet-400 transition-colors flex-shrink-0 text-sm mt-0.5">
                  →
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
