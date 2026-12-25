/**
 * Pure score-aggregation math shared by useScoring selectors and components
 * that compute over prop-passed question lists (e.g. SessionSummary).
 */
import { getDeltaBand } from "./format";
import { CASE_SKILLS } from "../data/questionTypes";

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

// Sessions that group scores without being a case.
const NON_CASE_SESSIONS = new Set(["quickfire", "review"]);

/** Legacy entries have no atomType; they all came from case questions. */
export const isCaseEntry = (q) => q.atomType == null || q.atomType === "company-question";

const caseSessions = (sessions) => sessions.filter((s) => !NON_CASE_SESSIONS.has(s.companyId));

/**
 * Set of case ids (company or scenario) with at least one scored case question.
 * Quick Screen, Review self-marks, Learn and Consult scores are not attempts at
 * a case, and neither are sessions opened but never answered.
 */
export function attemptedCompanyIds(sessions) {
  const attempted = caseSessions(sessions).filter((s) => s.questions.some(isCaseEntry));
  return new Set(attempted.map((s) => s.companyId));
}

/**
 * Per case: how many different questions were answered, and the average of the
 * latest score on each. Map of companyId to { answered, avg }.
 */
export function caseProgress(sessions) {
  const latest = new Map();
  for (const entry of answerLog(caseSessions(sessions))) {
    if (!isCaseEntry(entry)) continue;
    const scores = latest.get(entry.companyId) ?? new Map();
    scores.set(entry.atomId ?? `legacy-${scores.size}`, entry.score);
    latest.set(entry.companyId, scores);
  }
  return new Map(
    [...latest].map(([id, scores]) => [id, { answered: scores.size, avg: average([...scores.values()]) }]),
  );
}

const entryTime = (entry) => Date.parse(entry.timestamp ?? `${entry.date}T00:00:00`) || 0;

/** Every scored entry with its companyId and date, oldest first. */
export function answerLog(sessions) {
  return sessions
    .flatMap((s) => s.questions.map((q) => ({ ...q, companyId: s.companyId, date: s.date })))
    .sort((a, b) => entryTime(a) - entryTime(b));
}

const RECENT = 5;
const TREND_STEP = 0.3;

/**
 * Current standing on one skill, from its scores oldest first.
 * `recent` averages the last 5 answers, so old attempts stop counting. `trend`
 * compares the newer answers with the ones just before them ("up", "down",
 * "flat"), and is null below 4 answers, where it would be noise.
 */
export function skillStanding(scores) {
  const window = Math.min(RECENT, Math.floor(scores.length / 2));
  let trend = null;
  if (scores.length >= 4) {
    const change = average(scores.slice(-window)) - average(scores.slice(-2 * window, -window));
    trend = change >= TREND_STEP ? "up" : change <= -TREND_STEP ? "down" : "flat";
  }
  return { count: scores.length, recent: average(scores.slice(-RECENT)), trend };
}

/**
 * Standing per skill. Case answers count under their question type. Everything
 * else (Learn, Quick Screen, Consult) counts under its atomType, because a lever
 * exercise filed as "risk" says nothing about reading a case.
 */
export function skillsByType(log) {
  const scores = {};
  for (const entry of log) {
    const skill = isCaseEntry(entry) ? entry.type : entry.atomType;
    if (Number.isFinite(entry.score)) (scores[skill] ??= []).push(entry.score);
  }
  return Object.fromEntries(Object.entries(scores).map(([type, s]) => [type, skillStanding(s)]));
}

const MIN_ANSWERS = 2; // one good answer is not a skill
const WEAK_BELOW = 3;

/**
 * Case skills to work on, weakest first: [{ type, avg, count }], where avg is the
 * recent average. The one definition of a weak skill, for Home and Progress alike.
 */
export function weakSkills(skills) {
  return CASE_SKILLS.filter((type) => skills[type]?.count >= MIN_ANSWERS && skills[type].recent < WEAK_BELOW)
    .map((type) => ({ type, avg: skills[type].recent, count: skills[type].count }))
    .sort((a, b) => a.avg - b.avg);
}

export const MASTERY_LEVELS = [
  { name: "Beginner", skills: 0, score: 0 },
  { name: "Junior Analyst", skills: 2, score: 2.5 },
  { name: "Analyst", skills: 4, score: 3 },
  { name: "Senior Analyst", skills: 5, score: 3.5 },
  { name: "Associate", skills: 6, score: 4 },
];

/**
 * Mastery by skill, never by volume. A level needs a recent average of at least
 * `score` in at least `skills` of the six case skills, each backed by 2 or more
 * answers. Counting skills over a bar, instead of averaging across them, means a
 * strong skill cannot hide a weak one and trying a new skill never costs a level.
 * Returns { level, index, next } where next is { name, skills, score, have } or null.
 */
export function mastery(skills) {
  const rated = CASE_SKILLS.map((type) => skills[type]).filter((s) => s && s.count >= MIN_ANSWERS);
  const atOrAbove = (score) => rated.filter((s) => s.recent >= score).length;
  const index = MASTERY_LEVELS.findLastIndex((l) => atOrAbove(l.score) >= l.skills);
  const next = MASTERY_LEVELS[index + 1];
  return {
    level: MASTERY_LEVELS[index].name,
    index,
    next: next ? { ...next, have: atOrAbove(next.score) } : null,
  };
}
