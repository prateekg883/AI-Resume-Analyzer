/**
 * Results Dashboard Page
 * Displays full analysis results: ATS score, skills, keywords, suggestions, job roles.
 * Supports downloading the analysis report.
 */

import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { resumeAPI } from "../services/api";
import ATSScoreChart from "../components/ATSScoreChart";
import SkillsSection from "../components/SkillsSection";
import SuggestionsPanel from "../components/SuggestionsPanel";
import JobRoleCards from "../components/JobRoleCards";
import KeywordAnalysis from "../components/KeywordAnalysis";
import ResumePreview from "../components/ResumePreview";
import CareerRoadmap from "../components/CareerRoadmap";
import { CardSkeleton } from "../components/LoadingSpinner";
import toast from "react-hot-toast";

export default function ResultsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchResults();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchResults = async () => {
    try {
      setLoading(true);
      // Vercel Stateless Architecture: read directly from sessionStorage
      const storedData = sessionStorage.getItem("latest_analysis");
      if (storedData) {
        const parsed = JSON.parse(storedData);
        // Verify it matches the ID (or if ID is 'latest', just load it)
        if (id === 'latest' || parsed.id === id || parsed.analysis_id === id) {
          setData(parsed);
          setLoading(false);
          return;
        }
      }
      
      // Fallback: try to fetch from backend (will likely fail on Vercel but good for local dev)
      const res = await resumeAPI.getResults(id);
      setData(res.data.data);
    } catch (err) {
      toast.error("Failed to load results.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!data) return;
    const report = generateTextReport(data);
    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resume-analysis-${id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded!");
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-dark-border rounded w-1/3 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 dark:text-dark-muted text-lg">Analysis not found.</p>
        <Link to="/upload" className="btn-primary mt-4 inline-block">
          Upload New Resume
        </Link>
      </div>
    );
  }

  const tabs = [
    { key: "overview", label: "Overview", icon: "📊" },
    { key: "skills", label: "Skills", icon: "🔧" },
    { key: "keywords", label: "Keywords", icon: "🔑" },
    { key: "suggestions", label: "Suggestions", icon: "💡" },
    { key: "jobs", label: "Job Roles", icon: "🎯" },
    { key: "roadmap", label: "Roadmap", icon: "🗺️" },
  ];

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Analysis Results
          </h1>
          <p className="text-sm text-gray-500 dark:text-dark-muted mt-1">
            📄 {data.filename}
            {data.candidate_name && data.candidate_name !== "Unknown" && (
              <span className="ml-2">• 👤 {data.candidate_name}</span>
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleDownload} className="btn-secondary text-sm">
            ⬇️ Download Report
          </button>
          <Link to="/upload" className="btn-primary text-sm">
            + New Analysis
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon="📊"
          label="ATS Score"
          value={`${data.ats_score ?? 0}/100`}
          color="text-primary-600 dark:text-primary-400"
        />
        <StatCard
          icon="🔧"
          label="Skills Found"
          value={data.skills_detected?.length ?? 0}
          color="text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          icon="💡"
          label="Suggestions"
          value={data.suggestions?.length ?? 0}
          color="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          icon="🎯"
          label="Job Matches"
          value={data.job_roles?.length ?? 0}
          color="text-violet-600 dark:text-violet-400"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-dark-border rounded-xl p-1 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? "bg-white dark:bg-dark-card text-gray-900 dark:text-white shadow-sm"
                : "text-gray-500 dark:text-dark-muted hover:text-gray-700 dark:hover:text-dark-text"
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === "overview" && (
          <>
            <ATSScoreChart atsResult={data.ats_result} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SkillsSection
                skillsByCategory={data.skills_by_category || {}}
                totalSkills={data.skills_detected?.length || 0}
              />
              <SuggestionsPanel suggestions={data.suggestions?.slice(0, 5)} />
            </div>
          </>
        )}

        {activeTab === "skills" && (
          <SkillsSection
            skillsByCategory={data.skills_by_category || {}}
            totalSkills={data.skills_detected?.length || 0}
          />
        )}

        {activeTab === "keywords" && (
          <KeywordAnalysis
            keywordAnalysis={data.keyword_analysis}
            resumeKeywords={data.resume_keywords}
          />
        )}

        {activeTab === "suggestions" && (
          <SuggestionsPanel suggestions={data.suggestions} />
        )}

        {activeTab === "jobs" && (
          <JobRoleCards jobRoles={data.job_roles} />
        )}

        {activeTab === "roadmap" && (
          <CareerRoadmap roadmap={data.career_roadmap} />
        )}
      </div>

      {/* Floating resume preview button */}
      <ResumePreview analysisData={data} />
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="card text-center py-4">
      <span className="text-2xl block mb-1">{icon}</span>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-500 dark:text-dark-muted mt-0.5">{label}</p>
    </div>
  );
}

function generateTextReport(data) {
  const lines = [
    "═══════════════════════════════════════",
    "         AI RESUME ANALYZER REPORT          ",
    "═══════════════════════════════════════",
    "",
    `File: ${data.filename}`,
    `Candidate: ${data.candidate_name || "N/A"}`,
    `Date: ${new Date().toLocaleDateString()}`,
    "",
    "─── ATS SCORE ───────────────────────",
    `Total Score: ${data.ats_score}/100 (Grade: ${data.ats_result?.grade || "N/A"})`,
    `Feedback: ${data.ats_result?.feedback || ""}`,
    "",
    "─── SKILLS DETECTED ─────────────────",
    ...(data.skills_detected?.map((s) => `• ${s.skill} (${s.category})`) || []),
    "",
    "─── SUGGESTIONS ─────────────────────",
    ...(data.suggestions?.map((s, i) => `${i + 1}. [${s.category}] ${s.message}`) || []),
    "",
    "─── TOP JOB MATCHES ─────────────────",
    ...(data.job_roles?.slice(0, 5).map((r) => `• ${r.role}: ${r.match_percentage}% match`) || []),
    "",
    "─── MISSING KEYWORDS ────────────────",
    ...(data.missing_keywords?.map((k) => `• ${k}`) || []),
    "",
    "═══════════════════════════════════════",
    "    Generated by AI Resume Analyzer",
  ];
  return lines.join("\n");
}
