/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // AI Resume Analyzer brand — violet/indigo primary
        primary: {
          50:  "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
          800: "#5b21b6",
          900: "#4c1d95",
        },
        accent: {
          cyan:   "#06b6d4",
          pink:   "#ec4899",
          amber:  "#f59e0b",
          emerald:"#10b981",
        },
        dark: {
          bg:     "#0a0f1e",
          card:   "#111827",
          border: "#1f2937",
          text:   "#f1f5f9",
          muted:  "#94a3b8",
          glass:  "rgba(17,24,39,0.7)",
        },
      },
      fontFamily: {
        sans:  ["Inter", "system-ui", "sans-serif"],
        mono:  ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backgroundImage: {
        "hero-gradient":     "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
        "card-gradient":     "linear-gradient(135deg, rgba(124,58,237,0.1) 0%, rgba(6,182,212,0.1) 100%)",
        "glow-primary":      "radial-gradient(circle at 50% 50%, rgba(139,92,246,0.3) 0%, transparent 70%)",
        "grid-pattern":      "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
      animation: {
        "fade-in":         "fadeIn 0.4s ease-in-out",
        "fade-up":         "fadeUp 0.5s ease-out",
        "slide-up":        "slideUp 0.4s ease-out",
        "slide-in-right":  "slideInRight 0.3s ease-out",
        "slide-in-left":   "slideInLeft 0.3s ease-out",
        "pulse-slow":      "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "float":           "float 3s ease-in-out infinite",
        "glow":            "glow 2s ease-in-out infinite alternate",
        "shimmer":         "shimmer 2s linear infinite",
        "count-up":        "fadeIn 0.6s ease-out",
        "spin-slow":       "spin 8s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%":   { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        slideInRight: {
          "0%":   { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        slideInLeft: {
          "0%":   { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":      { transform: "translateY(-8px)" },
        },
        glow: {
          "0%":   { boxShadow: "0 0 20px rgba(139,92,246,0.3)" },
          "100%": { boxShadow: "0 0 40px rgba(139,92,246,0.6)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      boxShadow: {
        "glow-sm":  "0 0 15px rgba(139,92,246,0.25)",
        "glow-md":  "0 0 30px rgba(139,92,246,0.35)",
        "glow-lg":  "0 0 50px rgba(139,92,246,0.4)",
        "glass":    "0 8px 32px rgba(0,0,0,0.12)",
        "card":     "0 4px 24px rgba(0,0,0,0.06)",
        "card-hover":"0 8px 40px rgba(0,0,0,0.12)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
