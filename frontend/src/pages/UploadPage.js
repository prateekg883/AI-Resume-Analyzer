/**
 * Upload Page — AI Resume Analyzer
 * Drag-and-drop resume upload with optional job description input.
 * Triggers analysis and redirects to results.
 */

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useNavigate } from "react-router-dom";
import { resumeAPI } from "../services/api";
import { AnalyzingOverlay } from "../components/LoadingSpinner";
import toast from "react-hot-toast";

const MAX_SIZE_BYTES = 16 * 1024 * 1024; // 16 MB
const MAX_JD_CHARS   = 5000;

const ACCEPTED_TYPES = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
};

const ANALYSIS_FEATURES = [
  { icon: "📊", title: "ATS Score",      desc: "Compatibility out of 100" },
  { icon: "🔍", title: "Skill Detection", desc: "200+ technical & soft skills" },
  { icon: "🎯", title: "Job Matching",   desc: "Best-fit role recommendations" },
  { icon: "🔑", title: "Keywords",       desc: "Gap analysis vs job description" },
  { icon: "💡", title: "Suggestions",   desc: "Actionable improvements" },
  { icon: "🗺️", title: "Career Roadmap", desc: "Phased learning path" },
];

export default function UploadPage() {
  const [file, setFile]               = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [uploading, setUploading]     = useState(false);
  const [analyzing, setAnalyzing]     = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      const { code } = rejectedFiles[0].errors[0];
      if (code === "file-too-large") {
        toast.error("File exceeds 16 MB. Please upload a smaller file.");
      } else if (code === "file-invalid-type") {
        toast.error("Only PDF and DOCX files are supported.");
      } else {
        toast.error("File rejected. Please try a different file.");
      }
      return;
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      toast.success(`${acceptedFiles[0].name} selected`);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_SIZE_BYTES,
    multiple: false,
  });

  const handleAnalyze = async () => {
    if (!file) {
      toast.error("Please select a resume file first.");
      return;
    }
    try {
      setUploading(true);
      setUploadProgress(0);

      // Step 1: Upload & Analyze (Combined)
      // The backend now processes everything in one request to fix Vercel statelessness
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("job_description", jobDescription.trim());

      const uploadRes = await resumeAPI.upload(file, setUploadProgress, jobDescription.trim());
      const analysisData = uploadRes.data.data;
      
      // Save data directly to sessionStorage so ResultsPage can read it
      // This bypasses the need for the Vercel backend to remember it
      sessionStorage.setItem("latest_analysis", JSON.stringify(analysisData));
      
      setUploading(false);
      toast.success("Analysis complete! 🎉");
      navigate(`/results/${analysisData.id || analysisData.analysis_id || 'latest'}`);
    } catch (err) {
      setUploading(false);
      setAnalyzing(false);
      const msg = err.response?.data?.message || "Analysis failed. Please try again.";
      toast.error(msg);
    }
  };

  const removeFile = () => {
    setFile(null);
    setUploadProgress(0);
  };

  const jdWordCount = jobDescription.trim()
    ? jobDescription.trim().split(/\s+/).length
    : 0;
  const jdCharCount = jobDescription.length;

  return (
    <>
      {analyzing && <AnalyzingOverlay />}

      <div className="max-w-3xl mx-auto animate-fade-in">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Analyze Your Resume
          </h1>
          <p className="text-gray-500 dark:text-dark-muted">
            Upload your PDF or DOCX resume and get AI-powered career intelligence in under 30 seconds.
          </p>
        </div>

        {/* ── Upload Zone ─────────────────────────────────────────────────── */}
        <section className="card mb-6" aria-labelledby="upload-heading">
          <h2 id="upload-heading" className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            📄 Resume File
          </h2>

          {!file ? (
            <div
              {...getRootProps()}
              role="button"
              tabIndex={0}
              aria-label="Upload resume — drag and drop or click to browse"
              className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
                          transition-all duration-200 focus:outline-none focus:ring-2
                          focus:ring-primary-500 focus:ring-offset-2
                          ${isDragActive
                            ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                            : "border-gray-200 dark:border-dark-border hover:border-primary-400 hover:bg-gray-50 dark:hover:bg-dark-border"
                          }`}
            >
              <input {...getInputProps()} aria-hidden="true" />
              <div className="flex flex-col items-center gap-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all
                  ${isDragActive ? "bg-primary-100 dark:bg-primary-900/40" : "bg-gray-100 dark:bg-dark-border"}`}>
                  <span className="text-3xl" aria-hidden="true">
                    {isDragActive ? "📥" : "📤"}
                  </span>
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-700 dark:text-dark-text">
                    {isDragActive ? "Drop your resume here" : "Drag & drop your resume"}
                  </p>
                  <p className="text-sm text-gray-400 dark:text-dark-muted mt-1">
                    or{" "}
                    <span className="text-primary-600 dark:text-primary-400 font-medium">
                      click to browse files
                    </span>
                  </p>
                </div>
                <div className="flex gap-3" aria-label="Accepted formats">
                  <span className="px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-medium rounded-full border border-red-100 dark:border-red-900">
                    PDF
                  </span>
                  <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-medium rounded-full border border-blue-100 dark:border-blue-900">
                    DOCX
                  </span>
                  <span className="px-3 py-1 bg-gray-50 dark:bg-dark-border text-gray-500 dark:text-dark-muted text-xs font-medium rounded-full border border-gray-200 dark:border-dark-border">
                    Max 16 MB
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* File selected preview */
            <div
              className="flex items-center gap-4 p-4 bg-primary-50 dark:bg-primary-900/20
                         rounded-xl border border-primary-100 dark:border-primary-900"
              role="status"
              aria-live="polite"
              aria-label={`Selected file: ${file.name}`}
            >
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-2xl" aria-hidden="true">
                  {file.name.endsWith(".pdf") ? "📕" : "📘"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                  {file.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-dark-muted mt-0.5">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
                {uploading && (
                  <div className="mt-2" role="progressbar" aria-valuenow={uploadProgress} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-1.5 bg-primary-100 dark:bg-primary-900/40 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full progress-bar"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-xs text-primary-600 dark:text-primary-400 mt-1">
                      Uploading… {uploadProgress}%
                    </p>
                  </div>
                )}
              </div>
              {!uploading && (
                <button
                  onClick={removeFile}
                  aria-label="Remove selected file"
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20
                             rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-red-400"
                >
                  ✕
                </button>
              )}
            </div>
          )}
        </section>

        {/* ── Job Description (Optional) ───────────────────────────────────── */}
        <section className="card mb-6" aria-labelledby="jd-heading">
          <div className="flex items-center justify-between mb-3">
            <h2 id="jd-heading" className="text-lg font-semibold text-gray-900 dark:text-white">
              💼 Job Description
            </h2>
            <span className="text-xs text-gray-400 dark:text-dark-muted bg-gray-100 dark:bg-dark-border px-2 py-1 rounded-full">
              Optional
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-dark-muted mb-3">
            Paste a job description to unlock keyword gap analysis and tailored suggestions.
          </p>
          <textarea
            id="job-description"
            value={jobDescription}
            onChange={(e) => {
              if (e.target.value.length <= MAX_JD_CHARS) {
                setJobDescription(e.target.value);
              }
            }}
            placeholder="Paste the job description here…"
            rows={6}
            maxLength={MAX_JD_CHARS}
            aria-label="Job description (optional)"
            aria-describedby="jd-counter"
            className="input-field resize-none"
          />
          <div id="jd-counter" className="flex items-center justify-between mt-1.5">
            {jobDescription ? (
              <p className="text-xs text-gray-400 dark:text-dark-muted">
                {jdWordCount} words
              </p>
            ) : (
              <span />
            )}
            <p className={`text-xs ${jdCharCount > MAX_JD_CHARS * 0.9 ? "text-amber-500" : "text-gray-400 dark:text-dark-muted"}`}>
              {jdCharCount} / {MAX_JD_CHARS}
            </p>
          </div>
        </section>

        {/* ── Analyze Button ────────────────────────────────────────────────── */}
        <button
          onClick={handleAnalyze}
          disabled={!file || uploading || analyzing}
          aria-busy={uploading || analyzing}
          aria-label="Analyze resume"
          className="btn-primary w-full py-4 text-base"
        >
          {uploading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
              Uploading… {uploadProgress}%
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span aria-hidden="true">🚀</span>
              Analyze Resume
            </span>
          )}
        </button>

        {/* ── What gets analyzed ───────────────────────────────────────────── */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3" aria-label="Analysis features included">
          {ANALYSIS_FEATURES.map((item) => (
            <div
              key={item.title}
              className="p-4 bg-white dark:bg-dark-card rounded-xl border border-gray-100
                         dark:border-dark-border text-center hover:border-primary-200
                         dark:hover:border-primary-900 transition-colors"
            >
              <span className="text-2xl block mb-2" aria-hidden="true">{item.icon}</span>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.title}</p>
              <p className="text-xs text-gray-400 dark:text-dark-muted mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
