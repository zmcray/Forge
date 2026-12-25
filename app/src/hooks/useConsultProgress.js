import { useMemo } from "react";
import { createProgressStore, useStore } from "./progressStore";
import { clearDraft, getDraft } from "../utils/draftStore";
import { isRecord } from "../utils/normalizeRecordMap";
import { loadJSON } from "../utils/storage";

const STORAGE_KEY = "forge-consult";

/**
 * One consulting exercise per company in `forge-consult`, so a reload resumes
 * where the user was. `runId` identifies one graded attempt at the map.
 */
const store = createProgressStore({ storageKey: STORAGE_KEY, containerKey: "companies" });

const draftKey = (companyId) => `consult:${companyId}`;

/** Work typed before this store existed lives in forge-drafts. */
function legacyRecord(companyId) {
  const card = getDraft(draftKey(companyId))?.cards.decompose;
  if (!card) return {};
  const committed = card.phase === "revealed";
  return {
    text: card.text,
    committed,
    result: card.result,
    runId: committed ? getDraft(draftKey(companyId)).runId : null,
  };
}

function normalize(raw) {
  return {
    stage: raw.stage === "rank" ? "rank" : "decompose",
    text: typeof raw.text === "string" ? raw.text : "",
    committed: raw.committed === true,
    result: isRecord(raw.result) ? raw.result : null,
    runId: typeof raw.runId === "string" ? raw.runId : null,
    picks: Array.isArray(raw.picks) ? raw.picks.slice(0, 3) : [],
    rankScore: Number.isFinite(raw.rankScore) ? raw.rankScore : null,
    retry: raw.retry === true,
  };
}

export function patchConsult(companyId, patch) {
  store.patchRecord(companyId, (existing) =>
    Object.keys(existing).length ? patch : { ...legacyRecord(companyId), ...patch },
  );
}

/** Clear the attempt. The answers have been seen, so the next run is a retry. */
export function restartConsult(companyId) {
  store.patchRecord(companyId, { ...normalize({}), retry: true });
  clearDraft(draftKey(companyId));
}

/** A grade that lands after a restart must not attach to the new attempt. */
export function saveConsultGrade(companyId, runId, result) {
  if (store.getRecords(store.getSnapshot())[companyId]?.runId !== runId) return;
  store.patchRecord(companyId, { result });
}

// Reads storage directly, so a score saved by another tab counts.
const readStored = (companyId) =>
  loadJSON(STORAGE_KEY, { validate: isRecord, fallback: {} }).companies?.[companyId];

export const isConsultRanked = (companyId) => Number.isFinite(readStored(companyId)?.rankScore);

export function isConsultGraded(companyId, runId) {
  const record = readStored(companyId);
  return record?.runId === runId && isRecord(record.result);
}

export function consultStatus(record) {
  if (record.rankScore !== null) return "finished";
  return record.committed || record.text.trim() || record.picks.length ? "started" : "new";
}

export const hasScored = (sessions, atomId) =>
  sessions.some((s) => s.questions.some((q) => q.atomId === atomId));

export default function useConsultProgress() {
  const progress = useStore(store);

  return useMemo(() => {
    const records = store.getRecords(progress);
    return {
      getRecord: (companyId) => normalize(records[companyId] ?? legacyRecord(companyId)),
    };
  }, [progress]);
}
