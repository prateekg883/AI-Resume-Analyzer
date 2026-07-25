/**
 * App.js — AI Resume Analyzer
 * Root component: routing, context providers, layout, accessibility.
 */

import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useTheme } from "./context/ThemeContext";
import Sidebar from "./components/Sidebar";
import { LoadingSpinner } from "./components/LoadingSpinner";

// Lazy-load heavy pages for better initial load performance
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const UploadPage    = lazy(() => import("./pages/UploadPage"));
const ResultsPage   = lazy(() => import("./pages/ResultsPage"));
const HistoryPage   = lazy(() => import("./pages/HistoryPage"));
const LoginPage     = lazy(() => import("./pages/LoginPage"));

// Full-page suspense fallback
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-bg">
      <LoadingSpinner size="lg" text="Loading AI Resume Analyzer..." />
    </div>
  );
}

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      {/* Accessibility: skip to main content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2
                   focus:z-50 focus:px-4 focus:py-2 focus:bg-primary-600 focus:text-white
                   focus:rounded-lg focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      <Sidebar />

      {/* Main content — offset for sidebar on desktop, top bar on mobile */}
      <main
        id="main-content"
        className="lg:ml-60 pt-16 lg:pt-0 min-h-screen"
        role="main"
      >
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}

// Toast uses theme context, so it needs to be inside ThemeProvider
function ThemedToaster() {
  const { isDark } = useTheme();
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          borderRadius: "12px",
          fontSize: "14px",
          fontWeight: "500",
          background: isDark ? "#1f2937" : "#ffffff",
          color: isDark ? "#f1f5f9" : "#111827",
          border: isDark ? "1px solid #374151" : "1px solid #e5e7eb",
          boxShadow: "0 10px 40px rgba(0,0,0,0.12)",
        },
        success: {
          iconTheme: { primary: "#10b981", secondary: isDark ? "#1f2937" : "#fff" },
        },
        error: {
          iconTheme: { primary: "#ef4444", secondary: isDark ? "#1f2937" : "#fff" },
        },
      }}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <ThemedToaster />

          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Auth page — no sidebar */}
              <Route path="/login" element={<LoginPage />} />

              {/* App pages — with sidebar layout */}
              <Route
                path="/"
                element={
                  <AppLayout>
                    <DashboardPage />
                  </AppLayout>
                }
              />
              <Route
                path="/upload"
                element={
                  <AppLayout>
                    <UploadPage />
                  </AppLayout>
                }
              />
              <Route
                path="/results/:id"
                element={
                  <AppLayout>
                    <ResultsPage />
                  </AppLayout>
                }
              />
              <Route
                path="/history"
                element={
                  <AppLayout>
                    <HistoryPage />
                  </AppLayout>
                }
              />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
