/**
 * Case generation that outlives the screen that asked for it, like gradeRunner.
 * It takes up to a minute, so the user is free to leave Practice: the company is
 * saved when it arrives and GenerationNotice says so.
 */
import { ApiError, forgeFetch } from "./api";
import { addGeneratedCompany } from "./generatedCompanies";

const GENERATION_FAILED = "Generation failed, try again.";
const TIMEOUT_MS = 65000; // just past the function's 60s limit
const IDLE = { status: "idle", company: null, error: null };

let job = IDLE; // status: idle, loading, ready, error
const listeners = new Set();

function publish(next) {
  job = { ...IDLE, ...next };
  listeners.forEach((listener) => listener());
}

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getGeneration = () => job;

/** Forget a finished or failed job. A running one carries on. */
export function dismissGeneration() {
  if (job.status !== "loading") publish(IDLE);
}

export async function startGeneration() {
  if (job.status === "loading") return;
  publish({ status: "loading" });
  try {
    const company = await forgeFetch("/api/generate", {}, { timeoutMs: TIMEOUT_MS });
    addGeneratedCompany(company);
    publish({ status: "ready", company });
  } catch (err) {
    console.warn("[Forge] Company generation failed:", err);
    // Server text (e.g. a 502 once retries run out) is not fit for the user.
    const known = err instanceof ApiError || err.name === "TimeoutError" || !err.message;
    publish({ status: "error", error: known ? GENERATION_FAILED : err.message });
  }
}
