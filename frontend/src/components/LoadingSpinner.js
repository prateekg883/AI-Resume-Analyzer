/**
 * Loading Spinner and Skeleton components
 */

import React from "react";

export function LoadingSpinner({ size = "md", text = "" }) {
  const sizes = { sm: "w-4 h-4", md: "w-8 h-8", lg: "w-12 h-12" };
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${sizes[size]} border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin`}
      />
      {text && <p className="text-sm text-gray-500 dark:text-dark-muted">{text}</p>}
    </div>
  );
}

export function AnalyzingOverlay() {
  const steps = [
    "Extracting text from resume...",
    "Parsing resume sections...",
    "Detecting skills...",
    "Calculating ATS score...",
    "Matching job roles...",
    "Generating suggestions...",
  ];
  const [step, setStep] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % steps.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white dark:bg-dark-card rounded-2xl p-8 max-w-sm w-full mx-4 text-center shadow-2xl">
        <div className="w-16 h-16 bg-primary-50 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          Analyzing Resume
        </h3>
        <p className="text-sm text-primary-600 dark:text-primary-400 font-medium animate-pulse">
          {steps[step]}
        </p>
        <div className="mt-4 flex justify-center gap-1">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                i === step ? "bg-primary-600 w-4" : "bg-gray-200 dark:bg-dark-border"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="h-5 bg-gray-200 dark:bg-dark-border rounded w-1/3 mb-4" />
      <div className="space-y-3">
        <div className="h-3 bg-gray-200 dark:bg-dark-border rounded w-full" />
        <div className="h-3 bg-gray-200 dark:bg-dark-border rounded w-5/6" />
        <div className="h-3 bg-gray-200 dark:bg-dark-border rounded w-4/6" />
      </div>
    </div>
  );
}
