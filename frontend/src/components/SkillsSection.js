/**
 * Skills Section Component
 * Displays detected skills grouped by category with colored tags.
 * Also shows a bar chart of skill distribution.
 */

import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const CATEGORY_COLORS = {
  Programming: { bg: "bg-violet-50 dark:bg-violet-900/20", text: "text-violet-700 dark:text-violet-300", border: "border-violet-200 dark:border-violet-800" },
  Frontend: { bg: "bg-blue-50 dark:bg-blue-900/20", text: "text-blue-700 dark:text-blue-300", border: "border-blue-200 dark:border-blue-800" },
  Backend: { bg: "bg-green-50 dark:bg-green-900/20", text: "text-green-700 dark:text-green-300", border: "border-green-200 dark:border-green-800" },
  Database: { bg: "bg-orange-50 dark:bg-orange-900/20", text: "text-orange-700 dark:text-orange-300", border: "border-orange-200 dark:border-orange-800" },
  Cloud: { bg: "bg-sky-50 dark:bg-sky-900/20", text: "text-sky-700 dark:text-sky-300", border: "border-sky-200 dark:border-sky-800" },
  DevOps: { bg: "bg-teal-50 dark:bg-teal-900/20", text: "text-teal-700 dark:text-teal-300", border: "border-teal-200 dark:border-teal-800" },
  "AI/ML": { bg: "bg-pink-50 dark:bg-pink-900/20", text: "text-pink-700 dark:text-pink-300", border: "border-pink-200 dark:border-pink-800" },
  "Data Science": { bg: "bg-indigo-50 dark:bg-indigo-900/20", text: "text-indigo-700 dark:text-indigo-300", border: "border-indigo-200 dark:border-indigo-800" },
  "Soft Skills": { bg: "bg-yellow-50 dark:bg-yellow-900/20", text: "text-yellow-700 dark:text-yellow-300", border: "border-yellow-200 dark:border-yellow-800" },
  General: { bg: "bg-gray-50 dark:bg-gray-800", text: "text-gray-700 dark:text-gray-300", border: "border-gray-200 dark:border-gray-700" },
};

function getCategoryStyle(category) {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS["General"];
}

export default function SkillsSection({ skillsByCategory, totalSkills }) {
  const categories = Object.keys(skillsByCategory);

  // Chart data
  const chartData = {
    labels: categories,
    datasets: [
      {
        label: "Skills",
        data: categories.map((cat) => skillsByCategory[cat].length),
        backgroundColor: [
          "#8b5cf6", "#3b82f6", "#10b981", "#f97316",
          "#0ea5e9", "#14b8a6", "#ec4899", "#6366f1",
        ],
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.parsed.y} skill${ctx.parsed.y !== 1 ? "s" : ""}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 },
        grid: { color: "rgba(0,0,0,0.05)" },
      },
    },
  };

  if (!totalSkills || totalSkills === 0) {
    return (
      <div className="card">
        <h2 className="section-title mb-4">Skills Detected</h2>
        <p className="text-gray-500 dark:text-dark-muted text-sm">No skills detected in this resume.</p>
      </div>
    );
  }

  return (
    <div className="card animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="section-title">Skills Detected</h2>
        <span className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-semibold rounded-full">
          {totalSkills} skills
        </span>
      </div>

      {/* Bar Chart */}
      {categories.length > 0 && (
        <div className="h-40 mb-6">
          <Bar data={chartData} options={chartOptions} />
        </div>
      )}

      {/* Skills by Category */}
      <div className="space-y-4">
        {categories.map((category) => {
          const style = getCategoryStyle(category);
          return (
            <div key={category}>
              <h3 className="text-xs font-semibold text-gray-500 dark:text-dark-muted uppercase tracking-wider mb-2">
                {category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {skillsByCategory[category].map((skill) => (
                  <span
                    key={skill}
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border
                                ${style.bg} ${style.text} ${style.border}`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
