/**
 * Record the score of one saved question, once per run however many tabs have
 * it open. Shared by the question card and by the session, which resumes grades
 * for cards that are not on screen.
 */
import { readStoredCard, saveCard } from "./draftStore";
import { ensureGrade, gradeKeyFor, recordOnce } from "./gradeRunner";

/**
 * `committed` is the card as answered and `next` the card once scored. `record`
 * runs only if no tab has scored this attempt; otherwise the stored card wins.
 * `onSettled` receives whichever card now stands.
 */
export function recordAttempt({ draftKey, runId, questionId, committed, next, record, onSettled }) {
  return recordOnce(gradeKeyFor(draftKey, runId, questionId), () => {
    const stored = readStoredCard(draftKey, runId, questionId);
    if (stored && (stored.phase === "scored" || (stored.retry && !committed.retry))) {
      onSettled?.(stored);
      return;
    }
    record();
    saveCard(draftKey, questionId, next, runId);
    onSettled?.(next);
  });
}

export const gradedCard = (committed, result) => ({
  ...committed, phase: "scored", selfScore: result.score, result,
});

/** Ask again for a grade lost to a reload. Does nothing while a job for it exists. */
export function resumeGrade({ draftKey, runId, questionId, card, payload, onGraded }) {
  ensureGrade(gradeKeyFor(draftKey, runId, questionId), payload, (result) =>
    recordAttempt({
      draftKey, runId, questionId, committed: card,
      next: gradedCard(card, result),
      record: () => onGraded(result, card),
    }));
}
