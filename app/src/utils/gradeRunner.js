/**
 * LLM grading that outlives the component that asked for it. A component starts
 * a job and may unmount; `onSuccess` still runs when the grade arrives, so the
 * score is recorded wherever the user has navigated to.
 */
import { useSyncExternalStore } from "react";
import { ApiError } from "./api";
import { evaluateAnswer } from "./evaluateAnswer";

const jobs = new Map();
const listeners = new Set();

function publish(key, job) {
  if (job) jobs.set(key, job);
  else jobs.delete(key);
  listeners.forEach((listener) => listener());
}

// Leaving the page aborts its requests. That is not a failed grade: the job stays
// loading, so the saved answer stays pending and the next load asks again. If the
// page is still here (navigation cancelled, or restored by Back), it asks itself.
const STILL_HERE_MS = 5000;
let leaving = false;
let stayTimer;
let cutOff = [];

function stay() {
  clearTimeout(stayTimer);
  leaving = false;
  const resend = cutOff;
  cutOff = [];
  resend.forEach((send) => send());
}
function leave() {
  leaving = true;
  clearTimeout(stayTimer);
  stayTimer = setTimeout(stay, STILL_HERE_MS);
}
// Some browsers abort before pagehide, others never fire beforeunload.
if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", leave);
  window.addEventListener("pagehide", leave);
  window.addEventListener("pageshow", stay);
}

export const gradeKeyFor = (draftKey, runId, questionId) => `${draftKey}/${runId}/${questionId}`;

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Run `work` while holding a cross-tab lock. Runs at once where locks are missing. */
const withLock = (name, work) =>
  navigator.locks?.request ? navigator.locks.request(name, work) : work();

/**
 * Start grading, superseding any earlier job under the same key. `grade` sends
 * the payload. With `isPending`, one tab at a time grades this key: the others
 * wait, then ask `isPending()` whether the run still needs a grade. A closed tab
 * lets go of the lock, so a waiting one takes over.
 */
export function startGrade(key, payload, onSuccess, { grade = evaluateAnswer, isPending } = {}) {
  const token = {};
  const signature = JSON.stringify(payload);
  const settle = (job) => {
    if (jobs.get(key)?.token !== token) return;
    publish(key, { token, signature, ...job });
  };
  publish(key, { token, signature, status: "loading", result: null });
  const send = () => grade(payload).then(
    (result) => {
      if (jobs.get(key)?.token !== token) return; // cancelled or superseded
      const succeed = () => settle({ status: "success", result });
      const recording = onSuccess(result);
      if (recording?.then) return recording.then(succeed);
      succeed();
    },
    (err) => {
      if (leaving && !(err instanceof ApiError)) return void cutOff.push(begin);
      console.warn("[Forge] LLM evaluation failed:", err);
      settle({ status: "error", result: null, error: err });
    },
  );
  const begin = () => {
    if (jobs.get(key)?.token !== token) return; // cancelled or superseded meanwhile
    if (!isPending) return void send();
    withLock(`forge-grade-call:${key}`, () => {
      if (jobs.get(key)?.token !== token) return; // cancelled or superseded while waiting
      return isPending() ? send() : settle({ status: "success", result: null });
    });
  };
  begin();
}

/** Run a check-then-record step for one run under a lock, so two tabs cannot both pass the check. */
export const recordOnce = (key, record) => withLock(`forge-grade:${key}`, record);

/** Start only if this exact request is not already known: used to resume after a reload. */
export function ensureGrade(key, payload, onSuccess, options) {
  if (jobs.get(key)?.signature !== JSON.stringify(payload)) startGrade(key, payload, onSuccess, options);
}

export const cancelGrade = (key) => publish(key, null);

/** "loading" | "success" | "error", or null when no such job is known. */
export const gradeStatus = (key) => jobs.get(key)?.status ?? null;

export function useGrade(key) {
  return useSyncExternalStore(subscribe, () => jobs.get(key) ?? null);
}
