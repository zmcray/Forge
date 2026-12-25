import { useMemo } from "react";
import { createProgressStore, useStore } from "./progressStore";
import { isMemoStarted, normalizeMemo } from "../utils/memoFormat";
import { MEMO_RUBRIC } from "../utils/memoRubric";
import { isRecord } from "../utils/normalizeRecordMap";
import { hasSaveFailed, loadJSON } from "../utils/storage";

const STORAGE_KEY = "forge-memo";
// write: editing. grading: sent, no answer yet. self: the learner scores it, with
// the reference on screen. done: scored.
const PHASES = ["write", "grading", "self", "done"];

/**
 * One memo per company in `forge-memo`. `memo` is what the editor holds, and
 * does not change after submitting, so it is also the committed answer. `runId`
 * identifies one submission. `retry` is set once the reference has been seen.
 */
const store = createProgressStore({ storageKey: STORAGE_KEY, containerKey: "companies" });

const isScore = (n) => Number.isInteger(n) && n >= 1 && n <= 5;
const scoreOrNull = (n) => (isScore(n) ? n : null);

/** A stored grade the results can render, or null. */
function normalizeGrade(raw) {
  if (!isRecord(raw) || !isScore(raw.overall) || !isRecord(raw.dimensions)) return null;
  const rows = MEMO_RUBRIC.map(({ key }) => raw.dimensions[key]);
  const valid = rows.every(
    (row) =>
      isScore(row?.score) && [row.quote, row.reason, row.fix].every((t) => typeof t === "string"),
  );
  return valid ? raw : null;
}

function normalize(raw) {
  const record = isRecord(raw) ? raw : {};
  const score = scoreOrNull(record.score);
  let phase = PHASES.includes(record.phase) ? record.phase : "write";
  if (typeof record.runId !== "string" || (phase === "done" && score === null)) phase = "write";
  const selfScores = isRecord(record.selfScores) ? record.selfScores : {};
  return {
    phase,
    memo: normalizeMemo(record.memo),
    runId: typeof record.runId === "string" ? record.runId : null,
    submittedAt: typeof record.submittedAt === "string" ? record.submittedAt : null,
    grade: normalizeGrade(record.grade),
    selfScores: Object.fromEntries(
      MEMO_RUBRIC.map(({ key }) => [key, scoreOrNull(selfScores[key])]),
    ),
    score,
    firstScore: scoreOrNull(record.firstScore),
    retry: record.retry === true,
  };
}

const current = (companyId) => normalize(store.getRecords(store.getSnapshot())[companyId]);

/** Reads storage directly, so a score saved by another tab counts. */
function stored(companyId) {
  if (hasSaveFailed()) return current(companyId);
  const saved = loadJSON(STORAGE_KEY, { validate: isRecord, fallback: {} });
  return normalize(saved.companies?.[companyId]);
}

/** Whether this submission still waits for its grade, whichever tab is asking. */
export function isAwaitingGrade(companyId, runId) {
  const record = stored(companyId);
  return record.runId === runId && record.phase === "grading";
}

/** Change the memo being written. A no-op once it has been submitted. */
export function editMemo(companyId, change) {
  const { phase, memo } = current(companyId);
  if (phase !== "write") return;
  store.patchRecord(companyId, {
    memo: { ...memo, ...change, sections: { ...memo.sections, ...change.sections } },
  });
}

/** Commit the memo. Returns false when it is already in (a double click). */
export function submitMemo(companyId) {
  if (current(companyId).phase !== "write") return false;
  store.patchRecord(companyId, {
    phase: "grading",
    runId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    submittedAt: new Date().toISOString(),
    grade: null,
    selfScores: {},
    score: null,
  });
  return true;
}

/** Back to the editor before anything was revealed, so it is not a retry. */
export function reopenMemo(companyId) {
  if (current(companyId).phase === "grading") store.patchRecord(companyId, { phase: "write" });
}

export function startSelfScore(companyId) {
  if (current(companyId).phase === "grading") store.patchRecord(companyId, { phase: "self" });
}

export function setSelfScore(companyId, key, score) {
  const { phase, selfScores } = current(companyId);
  if (phase === "self") store.patchRecord(companyId, { selfScores: { ...selfScores, [key]: score } });
}

/**
 * Finish one submission, once. Returns the finished record, or null when the run
 * was scored already (another tab) or is no longer the current one.
 */
export function finishMemo(companyId, runId, { score, grade = null }) {
  const before = stored(companyId);
  if (before.runId !== runId || !["grading", "self"].includes(before.phase)) return null;
  store.patchRecord(companyId, {
    phase: "done",
    score,
    grade,
    firstScore: before.firstScore ?? score,
  });
  return before;
}

/** Edit the same memo again. The reference has been seen, so the next run is a retry. */
export function reviseMemo(companyId) {
  store.patchRecord(companyId, { phase: "write", retry: true });
}

/** Start from a blank page. Scores already recorded stay. */
export function restartMemo(companyId) {
  const { phase, retry, firstScore } = current(companyId);
  const seen = retry || phase === "self" || phase === "done";
  store.patchRecord(companyId, { ...normalize({}), retry: seen, firstScore });
}

export function memoStatus({ phase, memo, firstScore }) {
  if (phase === "done") return "finished";
  if (phase !== "write") return "submitted";
  if (isMemoStarted(memo)) return "started";
  return firstScore === null ? "new" : "again";
}

export default function useMemoProgress() {
  const progress = useStore(store);
  return useMemo(() => {
    const records = store.getRecords(progress);
    return { getRecord: (companyId) => normalize(records[companyId]) };
  }, [progress]);
}
