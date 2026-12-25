import { useMemo } from "react";
import { createProgressStore, useStore } from "./progressStore";
import { isRecord } from "../utils/normalizeRecordMap";

/**
 * One set of rulings per company in `forge-addbacks`, saved on every change.
 * `run` counts restarts, so a stale tab cannot commit rulings to a newer run.
 * `firstScore` outlives restarts: it is the score that counts.
 */
const store = createProgressStore({ storageKey: "forge-addbacks", containerKey: "companies" });

const RULINGS = ["accept", "reject", "resize"];
export const MAX_REASON_LENGTH = 200;

function normalizeEntry(raw) {
  return {
    ruling: RULINGS.includes(raw.ruling) ? raw.ruling : null,
    amount: Number.isFinite(raw.amount) ? raw.amount : null,
    reason: typeof raw.reason === "string" ? raw.reason.slice(0, MAX_REASON_LENGTH) : "",
  };
}

const scoreOrNull = (n) => (Number.isInteger(n) && n >= 1 && n <= 5 ? n : null);

function normalize(raw) {
  const rulings = isRecord(raw.rulings) ? Object.entries(raw.rulings) : [];
  const score = scoreOrNull(raw.score);
  return {
    rulings: Object.fromEntries(
      rulings.filter(([, entry]) => isRecord(entry)).map(([id, entry]) => [id, normalizeEntry(entry)]),
    ),
    score,
    firstScore: scoreOrNull(raw.firstScore) ?? score,
    run: Number.isInteger(raw.run) ? raw.run : 0,
    retry: raw.retry === true,
  };
}

/** Merge a change into one ruling. Ignored once the schedule is committed. */
export function saveRuling(companyId, itemId, patch) {
  store.patchRecord(companyId, (existing) => {
    const { rulings, score } = normalize(existing);
    if (score !== null) return {};
    const entry = { ...normalizeEntry({}), ...rulings[itemId], ...patch };
    return { rulings: { ...rulings, [itemId]: entry } };
  });
}

/**
 * Close the run with its score. True only for the call that closed it, so the
 * caller records one score however often, or from however many tabs, it is asked.
 */
export function commitRun(companyId, run, score) {
  let closed = false;
  store.patchRecord(companyId, (existing) => {
    const current = normalize(existing);
    if (current.score !== null || current.run !== run) return {};
    closed = true;
    return { score, firstScore: current.firstScore ?? score };
  });
  return closed;
}

/** Start over. The answers have been seen, so the next run is a retry. */
export function restartAddBacks(companyId) {
  store.patchRecord(companyId, (existing) => {
    const { run, firstScore } = normalize(existing);
    return { ...normalize({}), run: run + 1, firstScore, retry: true };
  });
}

export function addBackStatus(record) {
  if (record.score !== null) return "finished";
  return Object.values(record.rulings).some((entry) => entry.ruling || entry.reason) ? "started" : "new";
}

export default function useAddBackProgress() {
  const progress = useStore(store);
  return useMemo(() => {
    const records = store.getRecords(progress);
    return { getRecord: (companyId) => normalize(records[companyId] ?? {}) };
  }, [progress]);
}
