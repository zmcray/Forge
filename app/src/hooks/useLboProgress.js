import { useMemo } from "react";
import { createProgressStore, useStore } from "./progressStore";
import { isRecord } from "../utils/normalizeRecordMap";
import { parseNumericInput } from "../utils/format";
import { recordOnce } from "../utils/gradeRunner";
import { STAGES } from "../utils/lboLines";

/**
 * One paper LBO per company in `forge-lbo`:
 *   { runId, started, retry, stage, committed, inputs, verdict, score, firstScore, recorded }
 * `committed` counts stages handed in, `stage` is the one on screen (STAGES.length
 * is the debrief), `inputs` holds the typed text by line id, `firstScore` outlives
 * restarts, and `recorded` marks that this run's score is already in the log.
 */
const store = createProgressStore({ storageKey: "forge-lbo", containerKey: "companies" });

export const DEBRIEF = STAGES.length;
const MAX_INPUT_LENGTH = 24;

const newRunId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const clampStage = (value, max) => (Number.isInteger(value) ? Math.min(Math.max(value, 0), max) : 0);

const scoreOrNull = (n) => (Number.isInteger(n) && n >= 1 && n <= 5 ? n : null);

function normalize(raw) {
  const inputs = Object.fromEntries(
    Object.entries(isRecord(raw.inputs) ? raw.inputs : {}).filter(([, text]) => typeof text === "string"),
  );
  const started = raw.started === true && typeof raw.runId === "string";
  // A committed stage always has every line; a damaged record goes back to the first gap.
  const firstGap = STAGES.findIndex(({ lines }) =>
    lines.some((line) => parseNumericInput(inputs[line.id] ?? "") === null),
  );
  const committed = started
    ? Math.min(clampStage(raw.committed, DEBRIEF), firstGap === -1 ? DEBRIEF : firstGap)
    : 0;
  const score = scoreOrNull(raw.score);
  const verdict = isRecord(raw.verdict) ? raw.verdict : {};
  return {
    runId: started ? raw.runId : null,
    started,
    retry: raw.retry === true,
    committed,
    stage: clampStage(raw.stage, committed),
    inputs,
    verdict: {
      decision: ["yes", "no"].includes(verdict.decision) ? verdict.decision : null,
      driver: typeof verdict.driver === "string" ? verdict.driver : null,
    },
    score,
    firstScore: scoreOrNull(raw.firstScore) ?? score,
    recorded: raw.recorded === true,
  };
}

const EMPTY = normalize({});
const change = (companyId, patch) => store.patchRecord(companyId, (raw) => patch(normalize(raw)) ?? {});

/** Leave the prompt page. Does nothing if another tab already started. */
export const startLbo = (companyId) =>
  change(companyId, (record) =>
    record.started ? null : { ...EMPTY, runId: newRunId(), started: true, retry: record.retry, firstScore: record.firstScore },
  );

/** Clear the attempt. The answers have been seen, so the next run is a retry. */
export const restartLbo = (companyId) =>
  change(companyId, ({ firstScore }) => ({ ...EMPTY, firstScore, retry: true }));

/** Ignored once the line's stage is handed in, whichever tab did it. */
export const setLboInput = (companyId, stage, lineId, text) =>
  change(companyId, (record) =>
    record.committed === stage
      ? { inputs: { ...record.inputs, [lineId]: text.slice(0, MAX_INPUT_LENGTH) } }
      : null,
  );

export const setLboVerdict = (companyId, patch) =>
  change(companyId, (record) =>
    record.committed < DEBRIEF ? { verdict: { ...record.verdict, ...patch } } : null,
  );

/** Hand in a stage. `score` comes with the last one, which opens the debrief. */
export const commitLboStage = (companyId, stage, score = null) =>
  change(companyId, (record) => {
    if (record.committed !== stage) return null;
    const committed = stage + 1;
    return committed === DEBRIEF
      ? { committed, stage: DEBRIEF, score, firstScore: record.firstScore ?? score }
      : { committed };
  });

export const goToLboStage = (companyId, stage) => change(companyId, () => ({ stage }));

/**
 * Write a finished run to the score log, once. The flag is checked and set in
 * one storage write under a cross-tab lock, so a reload, a second render or a
 * second tab finds it set.
 */
export const recordLbo = (companyId, runId, addToLog) =>
  recordOnce(`lbo:${companyId}:${runId}`, () => {
    let first = false;
    change(companyId, (record) => {
      first = record.runId === runId && record.committed === DEBRIEF && !record.recorded;
      return first ? { recorded: true } : null;
    });
    if (first) addToLog();
  });

export function lboStatus(record) {
  if (record.committed === DEBRIEF) return "finished";
  return record.started ? "started" : "new";
}

export default function useLboProgress() {
  const progress = useStore(store);
  return useMemo(() => {
    const records = store.getRecords(progress);
    return { getRecord: (companyId) => (records[companyId] ? normalize(records[companyId]) : EMPTY) };
  }, [progress]);
}
