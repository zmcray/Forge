import { useState, useCallback, useEffect, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { SCENARIOS } from "../data/scenarios";
import { shuffleArray } from "../utils/format";
import { mergeScenario } from "../utils/scenarios";
import { withQuestionIds } from "../utils/questionIds";
import {
  addResult, clearDraft, countPendingInput, draftStore, getDraft, isSpentDraft, openDraft, patchDraft,
  selectResults,
} from "../utils/draftStore";
import { useScoringDispatch } from "../contexts/ScoringContext";
import useTimer from "./useTimer";
import useKeyboardShortcuts from "./useKeyboardShortcuts";

const LEAVE_PROMPT =
  "Leave this case? Your unsubmitted answers are saved on this device and will be here when you return.";
const discardPrompt = (n) =>
  `Finish this case? ${n} unsubmitted answer${n === 1 ? "" : "s"} will be discarded.`;

// Keep the saved order if it still matches the question set, else shuffle anew.
function orderQuestions(questions, saved) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  if (saved?.length === questions.length && saved.every((id) => byId.has(id))) {
    return saved.map((id) => byId.get(id));
  }
  return shuffleArray([...questions]);
}

// Owns the full lifecycle of a practice session: company selection (with
// scenario overlay), shuffled questions, timer wiring, per-question scoring,
// and the finish/summary flow. Returned as one cohesive object so screens
// take a single `session` prop instead of a dozen drilled values. Order, timer
// and results live in the case draft so leaving and returning loses nothing.
export default function usePracticeSession() {
  const navigate = useNavigate();
  const { addScore, updateSessionDuration } = useScoringDispatch();
  const timer = useTimer(15);

  const [selectedCompany, setSelectedCompany] = useState(null);
  const [statementView, setStatementView] = useState("income");
  const [showSummary, setShowSummary] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] = useState([]);

  const draftKey = selectedCompany?._scenarioId || selectedCompany?.id || null;
  const sessionQuestions = useSyncExternalStore(draftStore.subscribe, () => selectResults(draftKey));

  useEffect(() => {
    if (draftKey && timer.isRunning) patchDraft(draftKey, { elapsed: timer.elapsed });
  }, [draftKey, timer.isRunning, timer.elapsed]);

  // A grade can call this after the screen has gone, so it writes only to the
  // provider-level score record and the draft store, never to local state.
  const runId = getDraft(draftKey)?.runId;
  const handleScore = useCallback((type, score, meta) => {
    if (!draftKey) return;
    addScore({
      companyId: draftKey,
      questionType: type,
      score,
      delta: meta?.delta ?? null,
      unit: meta?.unit ?? null,
      band: meta?.band ?? null,
      atomId: meta?.atomId ?? null,
      atomType: meta?.atomType ?? null,
      feedback: meta?.feedback ?? null,
      answer: meta?.answer ?? null,
      retry: meta?.retry ?? false,
      // timestamp defaults to now() inside addScore (ISO8601)
    });
    if (meta?.retry) return;
    addResult(draftKey, { type, score, delta: meta?.delta ?? null, unit: meta?.unit ?? null, band: meta?.band ?? null, selfScore: meta?.selfScore ?? null, aiScore: meta?.aiScore ?? null }, runId);
  }, [draftKey, runId, addScore]);

  const startPractice = useCallback((company, scenarioId) => {
    const scenario = scenarioId && SCENARIOS.find(s => s.id === scenarioId);
    const practiceCompany = withQuestionIds(scenario ? mergeScenario(company, scenario) : company);
    const key = practiceCompany._scenarioId || practiceCompany.id;
    if (isSpentDraft(key, practiceCompany.questions.map((q) => q.id))) clearDraft(key);
    const draft = openDraft(key);
    const questions = orderQuestions(practiceCompany.questions, draft.order);
    patchDraft(key, { order: questions.map((q) => q.id) });
    setSelectedCompany(practiceCompany);
    setShuffledQuestions(questions);
    setShowSummary(false);
    timer.start(draft.elapsed);
    // Warmup ping to reduce cold-start latency on first evaluation
    fetch("/api/evaluate", { method: "OPTIONS" }).catch(() => {});
    setStatementView("income");
    // URL is owned by the caller (PracticeRoute syncs it), not the session.
  }, [timer]);

  // Leaving unmounts the route, and the session with it. Do not clear the
  // selected company here: the router navigates in a transition, so the route
  // would still be mounted and would restart the case and recreate its draft.
  const exit = useCallback(() => {
    timer.stop();
    navigate("/");
  }, [timer, navigate]);

  // Depends on live state directly, so no ref-mirror workaround is needed;
  // every consumer re-subscribes per render anyway.
  const finishCompany = useCallback(() => {
    if (!draftKey) return exit();
    const pending = countPendingInput(draftKey);
    if (pending > 0 && !window.confirm(discardPrompt(pending))) return;
    timer.stop();
    updateSessionDuration(draftKey, timer.elapsedMinutes);
    if (sessionQuestions.length > 0) {
      setShowSummary(true);
      return;
    }
    clearDraft(draftKey);
    exit();
  }, [timer, draftKey, sessionQuestions, updateSessionDuration, exit]);

  const closeSummary = useCallback(() => {
    if (draftKey) clearDraft(draftKey);
    exit();
  }, [draftKey, exit]);

  // Escape never discards work: with unsubmitted input it asks, then leaves the
  // draft in place; otherwise it finishes the case as the button does.
  const handleBack = () => {
    if (draftKey && countPendingInput(draftKey) > 0) {
      if (window.confirm(LEAVE_PROMPT)) exit();
      return;
    }
    finishCompany();
  };

  useKeyboardShortcuts({
    enabled: !!selectedCompany && !showSummary,
    onBack: handleBack,
  });

  return {
    selectedCompany,
    draftKey,
    statementView,
    setStatementView,
    showSummary,
    sessionQuestions,
    shuffledQuestions,
    timer,
    handleScore,
    startPractice,
    finishCompany,
    closeSummary,
  };
}
