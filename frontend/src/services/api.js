/**
 * API Service Layer
 * Centralized Axios instance with JWT interceptors and all API calls.
 */

import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || (window.location.origin.includes('localhost') ? "http://localhost:5000/api" : "/api");

// ─── Axios Instance ────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60s for analysis requests
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally (token expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ──────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
};

// ─── Resume API ────────────────────────────────────────────────────────────
export const resumeAPI = {
  /**
   * Upload and analyze a resume file.
   * @param {File} file - The PDF or DOCX file
   * @param {Function} onProgress - Upload progress callback (0-100)
   * @param {string} jobDescription - Optional job description
   */
  upload: (file, onProgress, jobDescription = "") => {
    const formData = new FormData();
    formData.append("resume", file);
    if (jobDescription) {
      formData.append("job_description", jobDescription);
    }
    return api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    });
  },

  /**
   * Analyze an uploaded resume.
   * @param {string} analysisId - ID returned from upload
   * @param {string} jobDescription - Optional job description for keyword matching
   */
  analyze: (analysisId, jobDescription = "") =>
    api.post("/analyze", { analysis_id: analysisId, job_description: jobDescription }),

  /** Get analysis results by ID */
  getResults: (analysisId) => api.get(`/results/${analysisId}`),

  /** Get job role matches */
  jobMatch: (analysisId) => api.post("/job-match", { analysis_id: analysisId }),

  /** Get improvement suggestions */
  getSuggestions: (analysisId) => api.get(`/suggestions/${analysisId}`),

  /** Get user's analysis history */
  getHistory: () => api.get("/history"),
};

export default api;
