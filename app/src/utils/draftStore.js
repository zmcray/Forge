/**
 * Unsubmitted and in-progress work, one draft per case (company or scenario id,
 * `consult:<id>` for Stage 2), so leaving a screen never loses typing.
 *
 * Shape in `forge-drafts`:
 * { version: 1, drafts: { [key]: {
 *     runId, updatedAt, order: string[] | null, elapsed: seconds,
 *     results: [],              // scored answers of this run, for the summary
 *     cards: { [questionId]: { phase, text, numeric, committedText, ... } }
 * } } }
 *
 * `runId` identifies one attempt at a case. A grade that lands after its run was
 * finished must not recreate or pollute a newer draft.
 */
import { createStore } from "../hooks/progressStore";
import { isRecord, stripNonRecords } from "./normalizeRecordMap";
import { loadJSON, saveJSON } from "./storage";

export const DRAFTS_STORAGE_KEY = "forge-drafts";
const MAX_DRAFTS = 20;
const DEFAULT_STATE = { version: 1, drafts: {} };
const NO_RESULTS = [];

const normalizeDraft = (draft) => ({
  runId: String(draft.runId),
  updatedAt: Number(draft.updatedAt) || 0,
  order: Array.isArray(draft.order) ? draft.order : null,
  elapsed: Number.isFinite(draft.elapsed) ? draft.elapsed : 0,
  results: Array.isArray(draft.results) ? draft.results.filter(isRecord) : NO_RESULTS,
  cards: stripNonRecords(draft.cards),
});

// Parsed drafts are cached against the raw string, so unchanged data keeps the
// same references and useSyncExternalStore selectors do not churn.
let cache = { raw: undefined, state: DEFAULT_STATE };

function load() {
  const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
  if (raw === cache.raw) return cache.state;
  const parsed = loadJSON(DRAFTS_STORAGE_KEY, {
    validate: (data) => isRecord(data) && isRecord(data.drafts),
    fallback: DEFAULT_STATE,
  });
  const drafts = Object.fromEntries(
    Object.entries(stripNonRecords(parsed.drafts)).map(([key, d]) => [key, normalizeDraft(d)]),
  );
  cache = { raw, state: { version: 1, drafts } };
  return cache.state;
}

export const draftStore = createStore({
  key: DRAFTS_STORAGE_KEY,
  load,
  save: (data) => {
    saveJSON(DRAFTS_STORAGE_KEY, data);
    cache = { raw: localStorage.getItem(DRAFTS_STORAGE_KEY), state: data };
  },
});

export const getDraft = (key) => draftStore.getSnapshot().drafts[key] ?? null;

export const selectResults = (key) => getDraft(key)?.results ?? NO_RESULTS;

function update(key, runId, change) {
  draftStore.setState((prev) => {
    const draft = prev.drafts[key];
    if (!draft || (runId && draft.runId !== runId)) return prev;
    return {
      ...prev,
      drafts: { ...prev.drafts, [key]: { ...draft, ...change(draft), updatedAt: Date.now() } },
    };
  });
}

/** Return the draft for a case, starting an empty one if there is none. */
export function openDraft(key) {
  draftStore.setState((prev) => {
    if (prev.drafts[key]) return prev;
    const draft = normalizeDraft({
      runId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      updatedAt: Date.now(),
    });
    const others = Object.entries(prev.drafts)
      .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_DRAFTS - 1);
    return { ...prev, drafts: { ...Object.fromEntries(others), [key]: draft } };
  });
  return getDraft(key);
}

export const patchDraft = (key, patch, runId) => update(key, runId, () => patch);

export const saveCard = (key, id, card, runId) =>
  update(key, runId, (draft) => ({ cards: { ...draft.cards, [id]: card } }));

export const addResult = (key, result, runId) =>
  update(key, runId, (draft) => ({ results: [...draft.results, result] }));

export function clearDraft(key) {
  draftStore.setState((prev) => {
    if (!prev.drafts[key]) return prev;
    const drafts = { ...prev.drafts };
    delete drafts[key];
    return { ...prev, drafts };
  });
}

/** Typed or revealed work that has not been recorded as a score yet. */
export function countPendingInput(key) {
  return Object.values(getDraft(key)?.cards ?? {}).filter((card) => {
    if (card.phase === "commit" || card.phase === "hint") {
      return Boolean(card.text?.trim()) || (card.numeric ?? null) !== null;
    }
    return card.phase === "reveal" && Boolean(card.needsSelfScore);
  }).length;
}
