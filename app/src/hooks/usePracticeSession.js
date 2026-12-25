import { useState, useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { SCENARIOS } from "../data/scenarios";
import { shuffleArray } from "../utils/format";
import { mergeScenario } from "../utils/scenarios";
import { questionKey, withQuestionIds } from "../utils/questionIds";
import {
  addResult, clearDraft, countPendingInput, draftStore, getDraft, isSpentDraft, openDraft, patchDraft,
  saveCard, selectResults,
} from "../utils/draftStore";
import { cancelGrade, gradeKeyFor, gradeStatus, subscribe as subscribeGrades } from "../utils/gradeRunner";
import { buildEntries, isMiss } from "../components/practice/debriefEntries";
import { useScoringDispatch } from "../contexts/ScoringContext";
import useTimer from "./useTimer";
import useKeyboardShortcuts from "./useKeyboardShortcuts";

const LEAVE_PROMPT =
  "Leave this case? Your unsubmitted answers are saved on this device and will be here when you return.";
const discardPrompt = (n) =>
  `Finish this case? ${n === 1 ? "1 answer is" : `${n} answers are`} not submitted and scored, and will not count.`;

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
  const [stage, setStage] = useState("answering"); // answering, debrief, left
  const [shuffledQuestions, setShuffledQuestions] = useState([]);
  const [retryKeys, setRetryKeys] = useState(null); // narrows the list to a retry round
  const showSummary = stage === "debrief";

  const draftKey = selectedCompany?._scenarioId || selectedCompany?.id || null;
  const draft = useSyncExternalStore(draftStore.subscribe, () => getDraft(draftKey));
  const sessionQuestions = selectResults(draftKey);
  const runId = draft?.runId;

  // A grade can fail or land while its card is not mounted, so the list reads
  // job statuses itself. Joined into a string to give React a stable snapshot.
  const statuses = useSyncExternalStore(subscribeGrades, () =>
    shuffledQuestions.map((q, i) => gradeStatus(gradeKeyFor(draftKey, runId, questionKey(q, i))) ?? "").join());
  const entries = useMemo(() => {
    const byKey = new Map(shuffledQuestions.map((q, i) => [questionKey(q, i), statuses.split(",")[i]]));
    return buildEntries({ questions: shuffledQuestions, draft, gradeStatus: (key) => byKey.get(key) });
  }, [shuffledQuestions, draft, statuses]);

  const visibleEntries = retryKeys ? entries.filter((e) => retryKeys.includes(e.key)) : entries;
  const currentIndex = Math.max(0, visibleEntries.findIndex((e) => e.key === draft?.current));

  useEffect(() => {
    if (draftKey && timer.isRunning) patchDraft(draftKey, { elapsed: timer.elapsed });
  }, [draftKey, timer.isRunning, timer.elapsed]);

  // Runs again when a late grade creates the session record after Finish.
  const resultCount = sessionQuestions.length;
  useEffect(() => {
    if (showSummary && resultCount > 0) updateSessionDuration(draftKey, timer.elapsedMinutes);
  }, [showSummary, resultCount, draftKey, timer.elapsedMinutes, updateSessionDuration]);

  // A grade can call this after the screen has gone, so it writes only to the
  // provider-level score record and the draft store, never to local state.
  const handleScore = useCallback((type, score, meta) => {
    if (!draftKey) return;
    const entry = {
      score,
      delta: meta?.delta ?? null,
      unit: meta?.unit ?? null,
      band: meta?.band ?? null,
      atomId: meta?.atomId ?? null,
      feedback: meta?.feedback ?? null,
      answer: meta?.answer ?? null,
    };
    addScore({
      ...entry,
      companyId: draftKey,
      questionType: type,
      atomType: meta?.atomType ?? null,
      retry: meta?.retry ?? false,
      // timestamp defaults to now() inside addScore (ISO8601)
    });
    if (!meta?.retry) addResult(draftKey, { type, ...entry }, runId);
  }, [draftKey, runId, addScore]);

  const startPractice = useCallback((company, scenarioId) => {
    const scenario = scenarioId && SCENARIOS.find(s => s.id === scenarioId);
    const practiceCompany = withQuestionIds(scenario ? mergeScenario(company, scenario) : company);
    const key = practiceCompany._scenarioId || practiceCompany.id;
    if (isSpentDraft(key, practiceCompany.questions.map((q) => q.id))) clearDraft(key);
    const saved = openDraft(key);
    const questions = orderQuestions(practiceCompany.questions, saved.order);
    patchDraft(key, { order: questions.map((q) => q.id) });
    setSelectedCompany(practiceCompany);
    setShuffledQuestions(questions);
    setRetryKeys(null);
    setStage("answering");
    timer.start(saved.elapsed);
    // Warmup ping to reduce cold-start latency on first evaluation
    fetch("/api/evaluate", { method: "OPTIONS" }).catch(() => {});
    setStatementView("income");
    // URL is owned by the caller (PracticeRoute syncs it), not the session.
  }, [timer]);

  // Leaving unmounts the route, and the session with it. Do not clear the
  // selected company here: the router navigates in a transition, so the route
  // would still be mounted and would restart the case and recreate its draft.
  const exit = useCallback((path = "/") => {
    timer.stop();
    navigate(path);
  }, [timer, navigate]);

  const goTo = useCallback((key) => patchDraft(draftKey, { current: key }), [draftKey]);

  const finishCompany = () => {
    if (!draftKey) return exit();
    const unseenFailures = entries.filter((e) => e.gradeFailed).length;
    const pending = countPendingInput(draftKey) + unseenFailures;
    if (pending > 0 && !window.confirm(discardPrompt(pending))) return;
    timer.stop();
    if (entries.some((e) => ["scored", "grading", "unscored"].includes(e.status))) {
      setStage("debrief");
      return;
    }
    clearDraft(draftKey);
    exit();
  };

  /** End the run from the debrief. "left" blanks the screen until the route changes. */
  const leaveDebrief = (path = "/") => {
    if (draftKey) clearDraft(draftKey);
    setStage("left");
    exit(path);
  };

  const resume = (key, onlyKeys) => {
    setRetryKeys(onlyKeys);
    goTo(key);
    setStage("answering");
    timer.start(timer.elapsed);
  };

  const openQuestion = (key) => resume(key, null);

  /** Reopen the missed questions as practice: the first scores stand. */
  const retryMisses = () => {
    const keys = entries.filter(isMiss).map((e) => e.key);
    for (const key of keys) {
      cancelGrade(gradeKeyFor(draftKey, runId, key));
      saveCard(draftKey, key, { phase: "commit", retry: true }, runId);
    }
    resume(keys[0], keys);
  };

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
    enabled: !!selectedCompany && stage === "answering",
    onBack: handleBack,
  });

  return {
    selectedCompany,
    draftKey,
    statementView,
    setStatementView,
    stage,
    showSummary,
    sessionQuestions,
    entries,
    visibleEntries,
    currentIndex,
    isRetryRound: retryKeys !== null,
    goTo,
    showAllQuestions: () => setRetryKeys(null),
    timer,
    handleScore,
    startPractice,
    finishCompany,
    leaveDebrief,
    openQuestion,
    retryMisses,
  };
}
