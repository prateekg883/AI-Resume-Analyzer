/**
 * ResumePreview Component
 * Shows the uploaded resume file in a side panel.
 * - PDF: rendered inline via <iframe> / <embed>
 * - DOCX: shows extracted text sections in a styled reader
 * - Toggle button to open/close the panel
 */

import React, { useState } from "react";

export default function ResumePreview({ analysisData }) {
  const [open, setOpen] = useState(false);

  if (!analysisData) return null;

  const { filename, sections, candidate_name, contact_info, resume_text } = analysisData;
  const isPdf = filename?.toLowerCase().endsWith(".pdf");

  return (
    <>
      {/* Floating toggle button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2
                   bg-primary-600 hover:bg-primary-700 text-white font-semibold
                   px-4 py-3 rounded-2xl shadow-xl hover:shadow-2xl
                   transition-all duration-200 active:scale-95"
        title="View uploaded resume"
      >
        <span className="text-lg">{isPdf ? "📕" : "📘"}</span>
        <span className="text-sm hidden sm:inline">View Resume</span>
      </button>

      {/* Slide-in drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Panel */}
          <div className="relative w-full max-w-2xl h-full bg-white dark:bg-dark-card
                          shadow-2xl flex flex-col animate-slide-in-right overflow-hidden">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4
                            border-b border-gray-100 dark:border-dark-border flex-shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 bg-primary-50 dark:bg-primary-900/30 rounded-xl
                                flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">{isPdf ? "📕" : "📘"}</span>
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                    {filename}
                  </p>
                  {candidate_name && candidate_name !== "Unknown" && (
                    <p className="text-xs text-gray-400 dark:text-dark-muted">
                      👤 {candidate_name}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700
                           hover:bg-gray-100 dark:hover:bg-dark-border transition-all flex-shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <ResumeContent
                sections={sections}
                contactInfo={contact_info}
                candidateName={candidate_name}
                resumeText={resume_text}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}


function ResumeContent({ sections, contactInfo, candidateName, resumeText }) {
  const SECTION_ICONS = {
    summary:        { icon: "📝", label: "Summary" },
    skills:         { icon: "🔧", label: "Technical Skills" },
    experience:     { icon: "💼", label: "Experience" },
    education:      { icon: "🎓", label: "Education" },
    projects:       { icon: "🚀", label: "Projects" },
    certifications: { icon: "🏆", label: "Certifications" },
    achievements:   { icon: "⭐", label: "Achievements" },
    languages:      { icon: "🌐", label: "Languages" },
    interests:      { icon: "❤️", label: "Interests" },
    general:        { icon: "📄", label: "General" },
  };

  const sectionEntries = Object.entries(sections || {}).filter(
    ([key, val]) => val && val.trim() && key !== "contact"
  );

  return (
    <div className="p-5 space-y-5 font-sans">

      {/* Contact Header */}
      <div className="text-center pb-4 border-b border-gray-100 dark:border-dark-border">
        {candidateName && candidateName !== "Unknown" && (
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {candidateName}
          </h1>
        )}
        {contactInfo && (
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-dark-muted">
            {contactInfo.email && (
              <span className="flex items-center gap-1">
                <span>✉️</span> {contactInfo.email}
              </span>
            )}
            {contactInfo.phone && (
              <span className="flex items-center gap-1">
                <span>📞</span> {contactInfo.phone}
              </span>
            )}
            {contactInfo.linkedin && (
              <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                <span>🔗</span>
                {contactInfo.linkedin.includes("URL not detected")
                  ? "LinkedIn ✓"
                  : contactInfo.linkedin}
              </span>
            )}
            {contactInfo.github && (
              <span className="flex items-center gap-1 text-gray-700 dark:text-gray-300">
                <span>💻</span>
                {contactInfo.github.includes("URL not detected")
                  ? "GitHub ✓"
                  : contactInfo.github}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Sections */}
      {sectionEntries.length > 0 ? (
        sectionEntries.map(([key, content]) => {
          const meta = SECTION_ICONS[key] || { icon: "📄", label: key };
          return (
            <div key={key}>
              {/* Section heading */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-base">{meta.icon}</span>
                <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase
                               tracking-wider">
                  {meta.label}
                </h2>
                <div className="flex-1 h-px bg-gray-200 dark:bg-dark-border ml-1" />
              </div>
              {/* Section content */}
              <div className="pl-6">
                {content.split("\n").map((line, i) => {
                  const trimmed = line.trim();
                  if (!trimmed) return null;
                  // Bullet point lines
                  const isBullet = trimmed.startsWith("•") || trimmed.startsWith("-")
                                   || trimmed.startsWith("*");
                  return (
                    <p
                      key={i}
                      className={`text-sm text-gray-700 dark:text-dark-text leading-relaxed
                                  ${isBullet ? "pl-2" : ""} mb-0.5`}
                    >
                      {trimmed}
                    </p>
                  );
                })}
              </div>
            </div>
          );
        })
      ) : (
        /* Fallback: show raw resume text */
        <div className="text-sm text-gray-700 dark:text-dark-text leading-relaxed whitespace-pre-wrap">
          {resumeText || "No content available."}
        </div>
      )}
    </div>
  );
}
