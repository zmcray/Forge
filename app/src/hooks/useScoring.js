import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { isRecord } from "../utils/normalizeRecordMap";
import { average, numericAccuracy, attemptedCompanyIds } from "../utils/scoreMath";
import { hasSaveFailed, loadJSON, saveJSON } from "../utils/storage";
import { liveStreak, updateStreak } from "../utils/streak";

const STORAGE_KEY = "forge-data";
const V1_BACKUP_KEY = "forge-data-v1-backup";
const SCHEMA_VERSION = 2;

/**
 * Schema v2 (current):
 * {
 *   version: 2,
 *   sessions: [{
 *     date: "YYYY-MM-DD",
 *     companyId: string,
 *     duration: number,
 *     questions: [{
 *       type: string,                 // questionType (metric/adjustment/valuation/risk/diagnostic/thesis)
 *       score: number,                // 1-5
 *       delta: number | null,         // quantitative delta vs model answer
 *       unit: string | null,          // "$M" | "%" | "x" | etc
 *       band: string | null,          // "exact" | "close" | "off" | "way_off"; absent on older entries
 *       atomId: string | null,        // stable ID of the learnable atom (e.g., "summit-q3", "ebitda-add-backs")
 *       atomType: string | null,      // "company-question" | "concept" | "lever" | "bridge" | "playbook" | null
 *       feedback: { strengths, gaps, suggestion } | null,  // full LLM feedback when qualitative
 *       timestamp: string | null,     // ISO8601 of when scored
 *       answer: string | null,        // the committed answer text (absent on older entries)
 *     }],
 *     retries?: [{ ...question, retry: true }]  // re-attempts after seeing the answer: practice only,
 *                                               // never counted in scores, accuracy or SRS
 *   }],
 *   streak: { current: number, lastDate: string | null }
 * }
 *
 * Schema v1 (legacy, auto-migrated on first read):
 * Same shape but no `version` field and questions only have `{type, score, delta, unit}`.
 */
const DEFAULT_STATE = {
  version: SCHEMA_VERSION,
  sessions: [],
  streak: { current: 0, lastDate: null },
};

/**
 * Migrate a v1-shape parsed object to v2 in place.
 * Adds `version: 2` at root and `{atomId, atomType, feedback, timestamp}` (all null) to every question entry.
 * Pre-existing v1 data isn't lost; it just lacks the new signal.
 */
function migrateV1ToV2(parsed) {
  // Backup v1 to a separate key before overwriting. Best-effort; failure shouldn't block the migration.
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) localStorage.setItem(V1_BACKUP_KEY, raw);
  } catch {
    // localStorage write failures (quota, disabled) shouldn't crash the app.
  }

  const sessions = (parsed.sessions || []).map(session => ({
    ...session,
    questions: (session.questions || []).map(q => ({
      type: q.type,
      score: q.score,
      delta: q.delta ?? null,
      unit: q.unit ?? null,
      atomId: q.atomId ?? null,
      atomType: q.atomType ?? null,
      feedback: q.feedback ?? null,
      timestamp: q.timestamp ?? null,
    })),
  }));

  return {
    version: SCHEMA_VERSION,
    sessions,
    streak: parsed.streak,
  };
}

/**
 * Deep-sanitize a parsed payload's sessions: drop non-object session entries,
 * coerce each session's questions to an array of object entries. Consumers
 * (`getAllScores`, dashboards, QuickFire) assume every session is an object
 * with an array of object questions, so this is the single trust boundary.
 */
function normalizeSessions(sessions) {
  return sessions.filter(isRecord).map((session) => ({
    ...session,
    questions: (Array.isArray(session.questions) ? session.questions : []).filter(isRecord),
  }));
}

/** Coerce streak to `{current: number, lastDate: string|null}` with safe defaults. */
function normalizeStreak(streak) {
  return {
    current: isRecord(streak) && typeof streak.current === "number" ? streak.current : 0,
    lastDate: isRecord(streak) && typeof streak.lastDate === "string" ? streak.lastDate : null,
  };
}

function loadData() {
  // storage.js owns the parse/validate/corrupt-backup layer; the v1 -> v2
  // migration below is scoring-specific and stays here.
  const parsed = loadJSON(STORAGE_KEY, {
    validate: (data) => isRecord(data) && Array.isArray(data.sessions),
    fallback: DEFAULT_STATE,
  });
  if (parsed === DEFAULT_STATE) return DEFAULT_STATE;

  // Deep-sanitize before anything consumes the shape. A corrupt inner entry
  // (sessions:[null], questions:null, streak:{}) behaves as if absent.
  const sanitized = {
    ...parsed,
    sessions: normalizeSessions(parsed.sessions),
    streak: normalizeStreak(parsed.streak),
  };

  // Migrate v1 (no version field) to v2.
  if (sanitized.version !== SCHEMA_VERSION) {
    const migrated = migrateV1ToV2(sanitized);
    // Persist migrated shape immediately so subsequent reads are fast and consistent.
    saveData(migrated);
    return migrated;
  }

  return sanitized;
}

function saveData(data) {
  saveJSON(STORAGE_KEY, data);
}

export default function useScoring() {
  const [data, setData] = useState(loadData);
  const latest = useRef(data);

  // Every write starts from what is in storage now, so another tab's scores
  // survive. After a failed write storage is behind, so memory wins.
  const write = useCallback((mutate) => {
    const next = mutate(hasSaveFailed() ? latest.current : loadData());
    latest.current = next;
    saveData(next);
    setData(next);
  }, []);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return;
      latest.current = loadData();
      setData(latest.current);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  /**
   * Persist a question score entry.
   *
   * @param {Object} entry
   * @param {string} entry.companyId
   * @param {string} entry.questionType            metric | adjustment | valuation | risk | diagnostic | thesis
   * @param {number} entry.score                   1-5
   * @param {number|null} [entry.delta]            quantitative delta vs model answer
   * @param {string|null} [entry.unit]
   * @param {string|null} [entry.band]             tolerance band from gradeNumeric
   * @param {string|null} [entry.atomId]           stable ID of the learnable atom (e.g., "summit-q3")
   * @param {string|null} [entry.atomType]         "company-question" | "concept" | "lever" | "bridge" | "playbook"
   * @param {{strengths: string[], gaps: string[], suggestion: string}|null} [entry.feedback]   full LLM feedback (qualitative only)
   * @param {string} [entry.timestamp]             ISO8601; defaults to now
   * @param {string|null} [entry.answer]           committed answer text
   * @param {boolean} [entry.retry]                re-attempt after seeing the answer; stored under `retries`
   */
  const addScore = useCallback((entry) => {
    write(prev => {
      const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
      const question = {
        type: entry.questionType,
        score: entry.score,
        delta: entry.delta ?? null,
        unit: entry.unit ?? null,
        band: entry.band ?? null,
        atomId: entry.atomId ?? null,
        atomType: entry.atomType ?? null,
        feedback: entry.feedback ?? null,
        timestamp: entry.timestamp ?? new Date().toISOString(),
        answer: entry.answer ?? null,
        ...(entry.retry ? { retry: true } : {}),
      };
      const append = (session) =>
        entry.retry
          ? { ...session, retries: [...(Array.isArray(session.retries) ? session.retries : []), question] }
          : { ...session, questions: [...session.questions, question] };
      const isTarget = (s) => s.date === today && s.companyId === entry.companyId;

      const sessions = prev.sessions.some(isTarget)
        ? prev.sessions.map(s => (isTarget(s) ? append(s) : s))
        : [...prev.sessions, append({ date: today, companyId: entry.companyId, duration: 0, questions: [] })];
      return { ...prev, sessions, streak: updateStreak(prev.streak, today) };
    });
  }, [write]);

  const updateSessionDuration = useCallback((companyId, duration) => {
    write(prev => {
      const today = new Date().toLocaleDateString("en-CA");
      const sessions = prev.sessions.map(s =>
        s.date === today && s.companyId === companyId
          ? { ...s, duration }
          : s
      );
      return { ...prev, sessions };
    });
  }, [write]);

  // The stored streak is only true if the user practised today or yesterday.
  const today = new Date().toLocaleDateString("en-CA");
  const streak = useMemo(() => liveStreak(data.streak, today), [data.streak, today]);

  // All derived reads are memoized per sessions snapshot so consumers get
  // referentially stable results and can hang further useMemo work off them.
  const allScores = useMemo(
    () => data.sessions.flatMap(s => s.questions),
    [data.sessions],
  );

  const scoresByType = useMemo(() => {
    const byType = {};
    for (const q of allScores) {
      if (!byType[q.type]) byType[q.type] = [];
      byType[q.type].push(q.score);
    }
    return byType;
  }, [allScores]);

  const weakSpots = useMemo(() => {
    // Intentional minimum sample size: weak spots are noise until at least
    // 10 total scored questions exist, regardless of per-type counts.
    if (allScores.length < 10) return null;

    const weaknesses = Object.entries(scoresByType)
      .map(([type, scores]) => ({
        type,
        avg: average(scores),
        count: scores.length,
      }))
      .filter(w => w.avg < 3.5 && w.count >= 2)
      .sort((a, b) => a.avg - b.avg);

    return weaknesses.length > 0 ? weaknesses : null;
  }, [allScores, scoresByType]);

  const quantitativeAccuracy = useMemo(() => numericAccuracy(allScores), [allScores]);

  const attemptedIds = useMemo(() => attemptedCompanyIds(data.sessions), [data.sessions]);

  // Getter API kept stable for existing callers/tests; each returns the
  // memoized value for its sessions snapshot.
  const getAllScores = useCallback(() => allScores, [allScores]);
  const getScoresByType = useCallback(() => scoresByType, [scoresByType]);
  const getWeakSpots = useCallback(() => weakSpots, [weakSpots]);
  const getQuantitativeAccuracy = useCallback(() => quantitativeAccuracy, [quantitativeAccuracy]);
  const getAttemptedCompanyIds = useCallback(() => attemptedIds, [attemptedIds]);

  return {
    data,
    addScore,
    updateSessionDuration,
    allScores,
    scoresByType,
    weakSpots,
    quantitativeAccuracy,
    attemptedCompanyIds: attemptedIds,
    getAllScores,
    getScoresByType,
    getWeakSpots,
    getQuantitativeAccuracy,
    getAttemptedCompanyIds,
    streak,
    sessions: data.sessions,
  };
}

// Exported for testing
export { loadData, saveData, updateStreak, migrateV1ToV2, SCHEMA_VERSION, STORAGE_KEY, V1_BACKUP_KEY };
