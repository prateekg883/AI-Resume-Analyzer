/**
 * Suggestions Panel Component
 * Displays prioritized resume improvement suggestions with icons and categories.
 */

import React, { useState } from "react";

const TYPE_CONFIG = {
  warning: {
    icon: "⚠️",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-200 dark:border-amber-800",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    label: "Action Required",
  },
  info: {
    icon: "💡",
    bg: "bg-blue-50 dark:bg-blue-900/20",
    border: "border-blue-200 dark:border-blue-800",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    label: "Suggestion",
  },
  success: {
    icon: "✅",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    border: "border-emerald-200 dark:border-emerald-800",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    label: "Great!",
  },
};

export default function SuggestionsPanel({ suggestions }) {
  const [filter, setFilter] = useState("all");

  if (!suggestions || suggestions.length === 0) {
    return (
      <div className="card">
        <h2 className="section-title mb-4">Improvement Suggestions</h2>
        <p className="text-gray-500 dark:text-dark-muted text-sm">No suggestions available.</p>
      </div>
    );
  }

  const filtered =
    filter === "all" ? suggestions : suggestions.filter((s) => s.type === filter);

  const counts = {
    all: suggestions.length,
    warning: suggestions.filter((s) => s.type === "warning").length,
    info: suggestions.filter((s) => s.type === "info").length,
    success: suggestions.filter((s) => s.type === "success").length,
  };

  return (
    <div className="card animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <h2 className="section-title">Improvement Suggestions</h2>
        <span className="text-sm text-gray-500 dark:text-dark-muted">
          {suggestions.length} total
        </span>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[
          { key: "all", label: "All", emoji: "📋" },
          { key: "warning", label: "Action", emoji: "⚠️" },
          { key: "info", label: "Tips", emoji: "💡" },
          { key: "success", label: "Good", emoji: "✅" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filter === tab.key
                ? "bg-primary-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-dark-border dark:text-dark-muted dark:hover:bg-gray-600"
            }`}
          >
            {tab.emoji} {tab.label} ({counts[tab.key]})
          </button>
        ))}
      </div>

      {/* Suggestions List */}
      <div className="space-y-3">
        {filtered.map((suggestion, idx) => {
          const config = TYPE_CONFIG[suggestion.type] || TYPE_CONFIG["info"];
          return (
            <div
              key={idx}
              className={`flex gap-3 p-4 rounded-xl border ${config.bg} ${config.border} animate-slide-up`}
            >
              <span className="text-xl flex-shrink-0 mt-0.5">{config.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${config.badge}`}
                  >
                    {config.label}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-dark-muted">
                    {suggestion.category}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-dark-text leading-relaxed">
                  {suggestion.message}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
