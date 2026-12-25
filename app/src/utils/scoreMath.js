/**
 * Pure score-aggregation math shared by useScoring selectors and components
 * that compute over prop-passed question lists (e.g. SessionSummary).
 */
import { getDeltaBand } from "./format";

const WITHIN_TOLERANCE = ["exact", "close"];

/** Arithmetic mean of a number array. Null for an empty list so callers can render a placeholder. */
export function average(values) {
  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/** Average of the `score` field across question entries. Null when empty. */
export function averageScore(questions) {
  return average(questions.map((q) => q.score));
}

/**
 * How many numeric answers landed within tolerance (band exact or close).
 * Deltas are never averaged: they carry different units ($M, %, days).
 * Entries saved before `band` existed fall back to the delta + unit bands.
 * Returns { within, total }, or null when there are no numeric answers.
 */
export function numericAccuracy(questions) {
  const bands = questions
    .filter((q) => q.band || q.delta != null)
    .map((q) => q.band ?? getDeltaBand(q.delta, q.unit));
  if (bands.length === 0) return null;
  return {
    within: bands.filter((band) => WITHIN_TOLERANCE.includes(band)).length,
    total: bands.length,
  };
}

/**
 * Set of companyIds that have at least one scored question.
 * Empty sessions (opened but never answered) do not count as attempts.
 */
export function attemptedCompanyIds(sessions) {
  const ids = new Set();
  for (const session of sessions) {
    if (session.questions.length > 0) ids.add(session.companyId);
  }
  return ids;
}
