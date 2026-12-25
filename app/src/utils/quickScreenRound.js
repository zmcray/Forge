/**
 * The Quick Screen round in progress, so a reload or a detour can pick it up.
 * `forge-quickscreen`: { version: 1, queue: [companyId],
 *                        results: [{ companyId, decision, reasoning }] }
 * Each score is already in the score record; this only holds the place.
 */
import { COMPANIES } from "../data/companies";
import { VERDICT_LABELS } from "../data/quickScreen";
import { isRecord } from "./normalizeRecordMap";
import { loadJSON, saveJSON } from "./storage";

const STORAGE_KEY = "forge-quickscreen";
const NO_ROUND = { queue: [], results: [] };
const byId = (id) => COMPANIES.find((c) => c.id === id);

/** { queue: [company], results: [{ company, decision, reasoning }] }, or null when there is none. */
export function loadRound() {
  const saved = loadJSON(STORAGE_KEY, {
    validate: (data) => isRecord(data) && Array.isArray(data.queue) && Array.isArray(data.results),
    fallback: NO_ROUND,
  });
  const queue = saved.queue.map(byId);
  const results = saved.results.filter(isRecord).map(({ companyId, decision, reasoning }) => ({
    company: byId(companyId), decision, reasoning: String(reasoning ?? ""),
  }));
  // Results answer the queue in order; anything else is not a round we can continue.
  const isValid =
    queue.length > 0 &&
    queue.every(Boolean) &&
    results.length <= queue.length &&
    results.every((r, i) => r.company === queue[i] && Object.hasOwn(VERDICT_LABELS, r.decision));
  return isValid ? { queue, results } : null;
}

export const saveRound = ({ queue, results }) =>
  saveJSON(STORAGE_KEY, {
    version: 1,
    queue: queue.map((c) => c.id),
    results: results.map(({ company, decision, reasoning }) => ({ companyId: company.id, decision, reasoning })),
  });

export const clearRound = () => saveJSON(STORAGE_KEY, { version: 1, ...NO_ROUND });
