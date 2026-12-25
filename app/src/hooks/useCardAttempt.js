import { useEffect, useState } from "react";
import { getDraft, saveCard } from "../utils/draftStore";
import { cancelGrade, ensureGrade, gradeKeyFor, startGrade, useGrade } from "../utils/gradeRunner";
import { gradedCard, recordAttempt } from "../utils/recordAttempt";

const EMPTY = {
  phase: "commit", // commit, hint, reveal, scored
  text: "",
  numeric: null,
  committedText: "",
  committedNumeric: null,
  selfScore: null,
  result: null, // LLM grade, once it has arrived
  needsSelfScore: false,
  retry: false, // the model answer has been seen: further scores are practice
};
const PHASES = ["commit", "hint", "reveal", "scored"];
let unsavedCards = 0;

/**
 * State of one question attempt. With a draftKey it is written to the case
 * draft on every change and restored on return; without one it lives in memory.
 * Grading runs outside the card (gradeRunner) so it survives unmounting.
 *
 * `payload` builds the grade request from the committed text (null for numeric
 * questions); `onGraded(result, state)` records the score.
 */
export default function useCardAttempt({ draftKey, questionId, payload, onGraded }) {
  const [{ runId, gradeKey, initial }] = useState(() => {
    const draft = draftKey ? getDraft(draftKey) : null;
    const saved = draft?.cards[questionId];
    return {
      runId: draft?.runId,
      gradeKey: draft ? gradeKeyFor(draftKey, draft.runId, questionId) : `card-${++unsavedCards}`,
      initial: saved && PHASES.includes(saved.phase) ? { ...EMPTY, ...saved } : EMPTY,
    };
  });
  const [state, setState] = useState(initial);
  const job = useGrade(gradeKey);

  const persist = (next) => {
    if (runId) saveCard(draftKey, questionId, next, runId);
  };
  const update = (patch) => {
    const next = { ...state, ...patch };
    setState(next);
    persist(next);
  };

  // Record a score once, however many tabs show this card, then show what stands.
  const settleCard = (committed, next, record) => {
    if (!runId) {
      record();
      setState(next);
      return undefined;
    }
    return recordAttempt({
      draftKey, runId, questionId, committed, next, record,
      onSettled: (card) => setState({ ...EMPTY, ...card }),
    });
  };
  const gradeCallback = (committed) => (result) =>
    settleCard(committed, gradedCard(committed, result), () => onGraded(result, committed));

  /** Finish the attempt with a score known here (numeric or self-given). */
  const settle = (patch, record) => settleCard(state, { ...state, ...patch }, record);

  const commit = () => {
    const committed = {
      ...state,
      phase: "reveal",
      committedText: state.text,
      committedNumeric: state.numeric,
      result: null,
      needsSelfScore: !payload,
    };
    setState(committed);
    persist(committed);
    if (payload) startGrade(gradeKey, payload(state.text), gradeCallback(committed));
  };

  // A reload loses the in-flight request but not the committed answer: resend.
  // Failure is deliberately not saved: unloading the page aborts the request,
  // which would otherwise look like a permanent grading failure.
  const awaiting = Boolean(payload) && state.phase === "reveal";
  useEffect(() => {
    if (awaiting) ensureGrade(gradeKey, payload(state.committedText), gradeCallback(state));
  });

  const errored = job?.status === "error";
  useEffect(() => {
    if (errored && state.phase === "reveal" && !state.needsSelfScore) {
      update({ needsSelfScore: true });
    }
  });

  const restart = () => {
    cancelGrade(gradeKey);
    const next = { ...EMPTY, retry: true };
    setState(next);
    persist(next);
  };

  // A grade recorded by an earlier instance of this card shows up through the job.
  const graded = job?.status === "success" && state.phase === "reveal" ? job.result : null;

  return {
    ...state,
    phase: graded ? "scored" : state.phase,
    selfScore: graded ? graded.score : state.selfScore,
    llmResult: graded ?? state.result,
    llmLoading: job?.status === "loading" && state.phase === "reveal",
    llmError: errored && (job.error ?? true),
    retried: state.retry,
    update,
    settle,
    commit,
    restart,
  };
}
