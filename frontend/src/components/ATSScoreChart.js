/**
 * ATS Score Chart — Enhancv-style layout
 * Shows overall score + 4 category scores (Content, Sections, Skills, Formatting)
 * with drill-down sub-items for each category.
 */

import React, { useState } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip } from "chart.js";

ChartJS.register(ArcElement, Tooltip);

const GRADE_META = {
  "A+": { color: "#059669", bg: "#d1fae5", ring: "#059669" },
  "A":  { color: "#10b981", bg: "#d1fae5", ring: "#10b981" },
  "B+": { color: "#3b82f6", bg: "#dbeafe", ring: "#3b82f6" },
  "B":  { color: "#60a5fa", bg: "#dbeafe", ring: "#60a5fa" },
  "C+": { color: "#f59e0b", bg: "#fef3c7", ring: "#f59e0b" },
  "C":  { color: "#fbbf24", bg: "#fef3c7", ring: "#fbbf24" },
  "D":  { color: "#f97316", bg: "#ffedd5", ring: "#f97316" },
  "F":  { color: "#ef4444", bg: "#fee2e2", ring: "#ef4444" },
};

function pct(score, max) {
  return max > 0 ? Math.round((score / max) * 100) : 0;
}

function StatusBadge({ status, pct: p }) {
  if (p >= 80) return <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">No issues</span>;
  if (p >= 50) return <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">Needs work</span>;
  return <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">Missing</span>;
}

function CategoryRow({ label, scorePct, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const color = scorePct >= 80 ? "#10b981" : scorePct >= 55 ? "#f59e0b" : "#ef4444";

  return (
    <div className="border border-gray-100 dark:border-dark-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-dark-border hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gray-800 dark:text-white uppercase tracking-wide">
            {label}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="text-sm font-bold px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: color + "22", color }}
          >
            {scorePct}%
          </span>
          <span className="text-gray-400 text-xs">{open ? "▲" : "▼"}</span>
        </div>
      </button>

      {open && (
        <div className="divide-y divide-gray-50 dark:divide-dark-border">
          {children}
        </div>
      )}
    </div>
  );
}

function SubItem({ label, score, max, detail }) {
  const p = pct(score, max);
  const barColor = p >= 80 ? "bg-emerald-500" : p >= 55 ? "bg-amber-500" : "bg-red-400";

  return (
    <div className="px-4 py-3 bg-white dark:bg-dark-card">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-white text-xs ${p >= 80 ? "bg-emerald-500" : p >= 55 ? "bg-amber-500" : "bg-red-400"}`}>
            {p >= 80 ? "✓" : "!"}
          </span>
          <span className="text-sm font-medium text-gray-700 dark:text-dark-text">{label}</span>
        </div>
        <StatusBadge pct={p} />
      </div>
      <div className="h-1.5 bg-gray-100 dark:bg-dark-border rounded-full overflow-hidden ml-6">
        <div className={`h-full ${barColor} rounded-full transition-all duration-700`} style={{ width: `${p}%` }} />
      </div>
      {detail && (
        <p className="text-xs text-gray-400 dark:text-dark-muted mt-1 ml-6">{detail}</p>
      )}
    </div>
  );
}

export default function ATSScoreChart({ atsResult }) {
  const score = atsResult?.total_score ?? 0;
  const grade = atsResult?.grade ?? "F";
  const profile = atsResult?.profile_type ?? null;
  const feedback = atsResult?.feedback ?? "";

  const contentPct  = atsResult?.content_pct  ?? 0;
  const sectionsPct = atsResult?.sections_pct ?? 0;
  const skillsPct   = atsResult?.skills_pct   ?? 0;
  const fmtPct      = atsResult?.formatting_pct ?? 0;

  const content   = atsResult?.content ?? {};
  const sections  = atsResult?.sections_analysis ?? {};
  const skillsA   = atsResult?.skills_analysis ?? {};
  const fmt       = atsResult?.formatting ?? {};

  // Fallback to flat breakdown for older results
  const breakdown = atsResult?.breakdown ?? {};

  const meta = GRADE_META[grade] || GRADE_META["F"];

  const chartData = {
    datasets: [{
      data: [score, 100 - score],
      backgroundColor: [meta.ring, "#f1f5f9"],
      borderWidth: 0,
      cutout: "80%",
    }],
  };

  const hasStructured = Object.keys(content).length > 0;

  return (
    <div className="card animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="section-title">ATS Score</h2>
        {profile && (
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
            profile === "fresher"
              ? "bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300"
              : "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
          }`}>
            {profile === "fresher" ? "🎓 Student / Fresher" : "💼 Experienced"}
          </span>
        )}
      </div>

      {/* Score + Category summary */}
      <div className="flex flex-col md:flex-row gap-8 mb-6">
        {/* Doughnut */}
        <div className="relative w-40 h-40 flex-shrink-0 mx-auto md:mx-0">
          <Doughnut data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } } }} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold text-gray-900 dark:text-white">{score}</span>
            <span className="text-xs text-gray-400 dark:text-dark-muted">/ 100</span>
            <span className="text-base font-bold mt-0.5" style={{ color: meta.color }}>
              Grade {grade}
            </span>
          </div>
        </div>

        {/* 4 category bars */}
        <div className="flex-1 space-y-3">
          {[
            { label: "Content",    pct: contentPct,  max: 40, icon: "📝" },
            { label: "Sections",   pct: sectionsPct, max: 30, icon: "📋" },
            { label: "Skills",     pct: skillsPct,   max: 20, icon: "🔧" },
            { label: "Formatting", pct: fmtPct,      max: 10, icon: "✨" },
          ].map(({ label, pct: p, max, icon }) => {
            const barColor = p >= 80 ? "bg-emerald-500" : p >= 55 ? "bg-blue-500" : p >= 35 ? "bg-amber-500" : "bg-red-400";
            return (
              <div key={label}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700 dark:text-dark-muted">
                    {icon} {label}
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{p}%</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-dark-border rounded-full overflow-hidden">
                  <div className={`h-full ${barColor} rounded-full transition-all duration-700`} style={{ width: `${p}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feedback banner */}
      <div className="px-4 py-3 rounded-xl text-sm font-medium mb-6"
        style={{ backgroundColor: meta.bg, color: meta.color }}>
        💡 {feedback}
      </div>

      {/* Drill-down categories */}
      <div className="space-y-3">
        {hasStructured ? (
          <>
            {/* CONTENT */}
            <CategoryRow label="Content" scorePct={contentPct} defaultOpen={true}>
              {Object.entries(content).map(([k, v]) => (
                <SubItem key={k} label={k.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase())}
                  score={v.score} max={v.max} detail={v.detail} />
              ))}
            </CategoryRow>

            {/* SECTIONS */}
            <CategoryRow label="Sections" scorePct={sectionsPct}>
              {Object.entries(sections).map(([k, v]) => (
                <SubItem key={k} label={k.charAt(0).toUpperCase()+k.slice(1)}
                  score={v.score} max={v.max} detail={v.detail} />
              ))}
            </CategoryRow>

            {/* SKILLS */}
            <CategoryRow label="Skills" scorePct={skillsPct}>
              <SubItem label="Skills Detected" score={skillsA.score ?? 0}
                max={skillsA.max ?? 20} detail={skillsA.detail ?? ""} />
            </CategoryRow>

            {/* FORMATTING */}
            <CategoryRow label="Formatting" scorePct={fmtPct}>
              {Object.entries(fmt).map(([k, v]) => (
                <SubItem key={k} label={k.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase())}
                  score={v.score} max={v.max} detail={v.detail} />
              ))}
            </CategoryRow>
          </>
        ) : (
          /* Fallback: flat breakdown bars for older results */
          <div className="space-y-3">
            {Object.entries(breakdown).map(([key, val]) => {
              const p = pct(val.score, val.max);
              const barColor = p >= 80 ? "bg-emerald-500" : p >= 55 ? "bg-blue-500" : "bg-amber-500";
              return (
                <div key={key}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-700 dark:text-dark-muted capitalize">{key}</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{val.score}/{val.max}</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-dark-border rounded-full overflow-hidden">
                    <div className={`h-full ${barColor} rounded-full transition-all duration-700`} style={{ width: `${p}%` }} />
                  </div>
                  {val.detail && <p className="text-xs text-gray-400 mt-0.5">{val.detail}</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
