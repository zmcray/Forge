export const QUESTION_TYPES = {
  metric: { label: "Metric Analysis", color: "bg-blue-100 text-blue-800", icon: "bar_chart", inputMode: "quantitative" },
  adjustment: { label: "EBITDA Adjustments", color: "bg-purple-100 text-purple-800", icon: "tune", inputMode: "quantitative" },
  valuation: { label: "Valuation", color: "bg-success-container text-on-success-container", icon: "payments", inputMode: "quantitative" },
  risk: { label: "Risk Assessment", color: "bg-error-container text-on-error-container", icon: "warning", inputMode: "qualitative" },
  diagnostic: { label: "Diagnostic", color: "bg-warning-container text-on-warning-container", icon: "troubleshoot", inputMode: "qualitative" },
  thesis: { label: "Investment Thesis", color: "bg-indigo-100 text-indigo-800", icon: "description", inputMode: "qualitative" },
  // Stage 2 consulting wedge atoms (MCR-96/MCR-97). Registered deliberately so
  // dashboards (WeakSpotCard, SessionSummary, ProgressDashboard) render them
  // first-class instead of leaning on info?. null-tolerance.
  "process-decomposition": { label: "Process Decomposition", color: "bg-secondary-container text-on-secondary-container", icon: "account_tree", inputMode: "qualitative" },
  "opportunity-ranking": { label: "AI Opportunity Ranking", color: "bg-tertiary-container text-on-tertiary-container", icon: "leaderboard", inputMode: "qualitative" },
  // Learn atoms and Quick Screen carry their atom type as the question type.
  "learn-exercise": { label: "Lesson Exercises", color: "bg-secondary-container text-on-secondary-container", icon: "menu_book", inputMode: "qualitative" },
  concept: { label: "Concept Cards", color: "bg-secondary-container text-on-secondary-container", icon: "lightbulb", inputMode: "qualitative" },
  lever: { label: "Value Levers", color: "bg-secondary-container text-on-secondary-container", icon: "tune", inputMode: "qualitative" },
  bridge: { label: "Value Bridge", color: "bg-secondary-container text-on-secondary-container", icon: "stacked_bar_chart", inputMode: "qualitative" },
  playbook: { label: "Playbooks", color: "bg-secondary-container text-on-secondary-container", icon: "auto_stories", inputMode: "qualitative" },
  "quick-screen": { label: "Quick Screen", color: "bg-tertiary-container text-on-tertiary-container", icon: "bolt", inputMode: "qualitative" },
  // Deal exercises: one score per run.
  "paper-lbo": { label: "Paper LBO", color: "bg-tertiary-container text-on-tertiary-container", icon: "calculate", inputMode: "quantitative" },
  "add-back": { label: "Add-back Rulings", color: "bg-tertiary-container text-on-tertiary-container", icon: "rule", inputMode: "quantitative" },
  "ic-memo": { label: "IC Memo", color: "bg-tertiary-container text-on-tertiary-container", icon: "edit_note", inputMode: "qualitative" },
};

/** The six deal skills that every case tests. Mastery is measured on these. */
export const CASE_SKILLS = ["metric", "adjustment", "valuation", "risk", "diagnostic", "thesis"];
