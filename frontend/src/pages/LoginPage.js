/**
 * Login / Register Page — AI Resume Analyzer
 * Handles sign-in and sign-up with form validation and accessibility.
 */

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const PASSWORD_MIN = 6;

function PasswordStrength({ password }) {
  if (!password || password.length < 1) return null;

  const checks = {
    length:  password.length >= PASSWORD_MIN,
    upper:   /[A-Z]/.test(password),
    number:  /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;

  const label = score <= 1 ? "Weak" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong";
  const color = score <= 1 ? "bg-red-400" : score === 2 ? "bg-amber-400" : score === 3 ? "bg-blue-400" : "bg-emerald-500";
  const textColor = score <= 1 ? "text-red-500" : score === 2 ? "text-amber-500" : score === 3 ? "text-blue-500" : "text-emerald-600";

  return (
    <div className="mt-1.5" aria-live="polite" aria-label={`Password strength: ${label}`}>
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= score ? color : "bg-gray-200 dark:bg-dark-border"}`}
          />
        ))}
      </div>
      <p className={`text-xs font-medium ${textColor}`}>{label} password</p>
    </div>
  );
}

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTabSwitch = (toLogin) => {
    setIsLogin(toLogin);
    setForm({ name: "", email: "", password: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
        toast.success("Welcome back! 👋");
      } else {
        if (!form.name.trim() || form.name.trim().length < 2) {
          toast.error("Please enter your full name (at least 2 characters).");
          return;
        }
        if (form.password.length < PASSWORD_MIN) {
          toast.error(`Password must be at least ${PASSWORD_MIN} characters.`);
          return;
        }
        await register(form.name.trim(), form.email, form.password);
        toast.success("Account created! Welcome to AI Resume Analyzer 🎉");
      }
      navigate("/");
    } catch (err) {
      const msg = err.response?.data?.message || "Something went wrong. Please try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50
                    dark:from-dark-bg dark:via-dark-card dark:to-dark-bg
                    flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700
                          rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Resume Analyzer</h1>
          <p className="text-gray-500 dark:text-dark-muted mt-1 text-sm">
            AI Powered Career Intelligence Platform
          </p>
        </div>

        {/* Card */}
        <div className="card shadow-xl">

          {/* Tabs */}
          <div className="flex bg-gray-100 dark:bg-dark-border rounded-xl p-1 mb-6" role="tablist">
            <button
              role="tab"
              aria-selected={isLogin}
              onClick={() => handleTabSwitch(true)}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all
                ${isLogin
                  ? "bg-white dark:bg-dark-card text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-dark-muted hover:text-gray-700"}`}
            >
              Sign In
            </button>
            <button
              role="tab"
              aria-selected={!isLogin}
              onClick={() => handleTabSwitch(false)}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all
                ${!isLogin
                  ? "bg-white dark:bg-dark-card text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-dark-muted hover:text-gray-700"}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>

            {/* Name (sign-up only) */}
            {!isLogin && (
              <div>
                <label className="label" htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Jane Doe"
                  autoComplete="name"
                  className="input-field"
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label className="label" htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete={isLogin ? "email" : "email"}
                className="input-field"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  className="input-field pr-12"
                  required
                  minLength={PASSWORD_MIN}
                  maxLength={128}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400
                             hover:text-gray-600 dark:hover:text-dark-text transition-colors
                             focus:outline-none focus:text-primary-500"
                >
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
              {!isLogin && <PasswordStrength password={form.password} />}
            </div>

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="btn-primary w-full mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
                  {isLogin ? "Signing in…" : "Creating account…"}
                </span>
              ) : (
                isLogin ? "Sign In →" : "Create Account →"
              )}
            </button>
          </form>

          {/* Guest option */}
          <div className="mt-4 text-center">
            <Link
              to="/"
              className="text-sm text-gray-500 dark:text-dark-muted
                         hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              Continue as guest — no history saved
            </Link>
          </div>
        </div>

        {/* Feature preview */}
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          {[
            { icon: "📊", label: "ATS Score" },
            { icon: "🗺️", label: "Roadmap" },
            { icon: "🎯", label: "Job Matching" },
          ].map((f) => (
            <div
              key={f.label}
              className="p-3 bg-white dark:bg-dark-card rounded-xl shadow-sm
                         border border-gray-100 dark:border-dark-border"
            >
              <span className="text-2xl block mb-1" aria-hidden="true">{f.icon}</span>
              <p className="text-xs font-medium text-gray-600 dark:text-dark-muted">{f.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
