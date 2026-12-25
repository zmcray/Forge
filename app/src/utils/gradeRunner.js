/**
 * LLM grading that outlives the component that asked for it. A component starts
 * a job and may unmount; `onSuccess` still runs when the grade arrives, so the
 * score is recorded wherever the user has navigated to.
 */
import { useSyncExternalStore } from "react";
import { evaluateAnswer } from "./evaluateAnswer";

const jobs = new Map();
const listeners = new Set();

function publish(key, job) {
  if (job) jobs.set(key, job);
  else jobs.delete(key);
  listeners.forEach((listener) => listener());
}

export const gradeKeyFor = (draftKey, runId, questionId) => `${draftKey}/${runId}/${questionId}`;

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Start grading, superseding any earlier job under the same key. `grade` sends the payload. */
export function startGrade(key, payload, onSuccess, grade = evaluateAnswer) {
  const token = {};
  const signature = JSON.stringify(payload);
  const settle = (job) => {
    if (jobs.get(key)?.token !== token) return;
    publish(key, { token, signature, ...job });
  };
  publish(key, { token, signature, status: "loading", result: null });
  grade(payload).then(
    (result) => {
      if (jobs.get(key)?.token !== token) return; // cancelled or superseded
      const succeed = () => settle({ status: "success", result });
      const recording = onSuccess(result);
      if (recording?.then) return recording.then(succeed);
      succeed();
    },
    (err) => {
      console.warn("[Forge] LLM evaluation failed:", err);
      settle({ status: "error", result: null, error: err });
    },
  );
}

/**
 * Run a check-then-record step for one run while holding a cross-tab lock, so
 * two tabs cannot both pass the check. Runs at once where locks are missing.
 */
export function recordOnce(key, record) {
  if (!navigator.locks?.request) return record();
  return navigator.locks.request(`forge-grade:${key}`, record);
}

/** Start only if this exact request is not already known: used to resume after a reload. */
export function ensureGrade(key, payload, onSuccess, grade) {
  if (jobs.get(key)?.signature !== JSON.stringify(payload)) startGrade(key, payload, onSuccess, grade);
}

export const cancelGrade = (key) => publish(key, null);

/** "loading" | "success" | "error", or null when no such job is known. */
export const gradeStatus = (key) => jobs.get(key)?.status ?? null;

export function useGrade(key) {
  return useSyncExternalStore(subscribe, () => jobs.get(key) ?? null);
}
