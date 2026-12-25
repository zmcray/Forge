/**
 * Unsubmitted and in-progress work, one draft per case (company or scenario id,
 * `consult:<id>` for Stage 2), so leaving a screen never loses typing.
 *
 * Shape in `forge-drafts`:
 * { version: 1, drafts: { [key]: {
 *     runId, startedAt, updatedAt, order: string[] | null, elapsed: seconds,
 *     current: string | null,   // id of the question in focus
 *     finished: boolean,        // Finish was pressed; the debrief is showing
 *     closed: boolean,          // debrief closed, kept only until its last grade lands
 *     results: [],              // scored answers of this run, for the summary
 *     cards: { [questionId]: { phase, text, numeric, committedText, ... } }
 * } } }
 *
 * `runId` identifies one attempt at a case. A grade that lands after its run was
 * finished must not recreate or pollute a newer draft.
 */
import { createStore } from "../hooks/progressStore";
import { isRecord, stripNonRecords } from "./normalizeRecordMap";
import { hasSaveFailed, loadJSON, saveJSON } from "./storage";

export const DRAFTS_STORAGE_KEY = "forge-drafts";
const MAX_DRAFTS = 20;
/** One draft holds every Learn answer, so it is not one of MAX_DRAFTS and is never evicted. */
export const LEARN_DRAFT_KEY = "learn";
const DEFAULT_STATE = { version: 1, drafts: {} };
const NO_RESULTS = [];

const normalizeDraft = (draft) => ({
  runId: String(draft.runId),
  startedAt: Number(draft.startedAt) || Number(draft.updatedAt) || 0,
  updatedAt: Number(draft.updatedAt) || 0,
  order: Array.isArray(draft.order) ? draft.order : null,
  elapsed: Number.isFinite(draft.elapsed) ? draft.elapsed : 0,
  current: typeof draft.current === "string" ? draft.current : null,
  finished: draft.finished === true,
  closed: draft.closed === true,
  results: Array.isArray(draft.results) ? draft.results.filter(isRecord) : NO_RESULTS,
  cards: stripNonRecords(draft.cards),
});

// Parsed drafts are cached against the raw string, so unchanged data keeps the
// same references and useSyncExternalStore selectors do not churn.
let cache = { raw: undefined, state: DEFAULT_STATE };

// Storage can be blocked outright, where even reading throws.
function readRaw() {
  try {
    return localStorage.getItem(DRAFTS_STORAGE_KEY);
  } catch (err) {
    console.warn("[Forge] Could not read drafts:", err.message);
    return null;
  }
}

function load() {
  const raw = readRaw();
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
    cache = { raw: readRaw(), state: data };
  },
});

export const getDraft = (key) => draftStore.getSnapshot().drafts[key] ?? null;

/** The card as stored right now, including another tab's writes not yet announced. */
export function readStoredCard(key, runId, id) {
  const { drafts } = hasSaveFailed() ? draftStore.getSnapshot() : load();
  return drafts[key]?.runId === runId ? (drafts[key].cards[id] ?? null) : null;
}

/** Typed or revealed work that waits on the user before it can be scored. */
const isPending = (card) => {
  if (card.phase === "commit" || card.phase === "hint") {
    return Boolean(card.text?.trim()) || (card.numeric ?? null) !== null;
  }
  return card.phase === "reveal" && Boolean(card.needsSelfScore);
};
/** Submitted, with no AI grade yet. */
const isUngraded = (card) => card.phase === "reveal" && !card.needsSelfScore;
const hasFirstScore = (card) => card?.phase === "scored" || Boolean(card?.retry);

export const pendingCount = (draft) => Object.values(draft?.cards ?? {}).filter(isPending).length;
export const ungradedCount = (draft) => Object.values(draft?.cards ?? {}).filter(isUngraded).length;

/**
 * Where a run stands. Opening a case and Home's next step both read this, so
 * they cannot disagree about whether there is work to keep.
 * - "empty": opened, nothing answered
 * - "open": has answers, input or a grade to wait for; opening it resumes it
 * - "finished": Finish was pressed or every question is scored, and the debrief
 *   is still to be closed; opening it shows the debrief
 * - "closed": the debrief was closed and nothing is left to grade; opening the
 *   case starts a new run
 */
export function runStatus(draft) {
  if (!draft) return "empty";
  const cards = Object.values(draft.cards);
  if (draft.closed) return cards.some(isUngraded) ? "finished" : "closed";
  if (draft.finished) return "finished";
  if (cards.some((card) => isPending(card) || isUngraded(card))) return "open";
  if (draft.order?.length && draft.order.every((id) => hasFirstScore(draft.cards[id]))) return "finished";
  return draft.results.length > 0 || cards.some(hasFirstScore) ? "open" : "empty";
}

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

// What to keep when there are too many: unscored work, then scores, then the rest.
function keepRank(draft) {
  if (pendingCount(draft) + ungradedCount(draft) > 0) return 2;
  return draft.results.length > 0 && !draft.closed ? 1 : 0;
}

function evict(drafts, limit) {
  const { [LEARN_DRAFT_KEY]: learn, ...rest } = drafts;
  const kept = Object.entries(rest)
    .sort(([, a], [, b]) => keepRank(b) - keepRank(a) || b.updatedAt - a.updatedAt)
    .slice(0, limit);
  return { ...Object.fromEntries(kept), ...(learn && { [LEARN_DRAFT_KEY]: learn }) };
}

/** Return the draft for a case, starting an empty one if there is none. */
export function openDraft(key) {
  draftStore.setState((prev) => {
    if (prev.drafts[key]) return prev;
    const draft = normalizeDraft({
      runId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      updatedAt: Date.now(),
    });
    const limit = key === LEARN_DRAFT_KEY ? MAX_DRAFTS : MAX_DRAFTS - 1;
    return { ...prev, drafts: { ...evict(prev.drafts, limit), [key]: draft } };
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
export const countPendingInput = (key) => pendingCount(getDraft(key));
