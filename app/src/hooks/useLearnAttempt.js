import { useCallback, useState } from "react";
import { useScoringDispatch } from "../contexts/ScoringContext";
import { openDraft } from "../utils/draftStore";
import { BAND_SCORES, gradeNumeric } from "../utils/expectedAnswer";
import { LEARN_SESSION_ID } from "../utils/learnScores";
import useCardAttempt from "./useCardAttempt";

/** One draft holds every Learn answer, keyed by atom id (unique across Learn). */
export const LEARN_DRAFT_KEY = "learn";

/** Write a Learn grade to the shared score record. */
export function useRecordLearnScore() {
  const { addScore } = useScoringDispatch();
  return useCallback((entry) => addScore({ companyId: LEARN_SESSION_ID, ...entry }), [addScore]);
}

/**
 * One committed answer in Learn: kept across reloads, graded, and recorded.
 *
 * Numeric answers (`expected` set) are graded on commit from the answer key.
 * Written ones go to the AI grader; if it is down the learner scores the answer.
 * `onAttempted(score)` runs on commit (score null until known) and again with
 * the grade, but never for a retry, which is practice only.
 */
export default function useLearnAttempt({
  atomId, atomType, questionType, payload, expected, onAttempted,
}) {
  useState(() => openDraft(LEARN_DRAFT_KEY)); // once, before the attempt reads it
  const record = useRecordLearnScore();

  const finish = (committed, score, details) => {
    record({ questionType, score, atomId, atomType, retry: committed.retry, ...details });
    if (!committed.retry) onAttempted?.(score);
  };

  const attempt = useCardAttempt({
    draftKey: LEARN_DRAFT_KEY,
    questionId: atomId,
    payload: expected ? null : payload,
    onGraded: (result, committed) =>
      finish(committed, result.score, {
        feedback: {
          strengths: result.strengths ?? [],
          gaps: result.gaps ?? [],
          suggestion: result.suggestion ?? "",
        },
        answer: committed.committedText,
      }),
  });

  const { band, delta } =
    expected && attempt.committedNumeric !== null
      ? gradeNumeric(attempt.committedNumeric, expected)
      : { band: null, delta: null };

  const commit = () => {
    if (!expected) {
      if (!attempt.retry) onAttempted?.(null);
      attempt.commit();
      return;
    }
    const grade = gradeNumeric(attempt.numeric, expected);
    const score = BAND_SCORES[grade.band];
    attempt.update({
      phase: "scored",
      committedText: attempt.text,
      committedNumeric: attempt.numeric,
      selfScore: score,
    });
    finish(attempt, score, {
      delta: grade.delta,
      unit: expected.unit,
      band: grade.band,
      answer: [attempt.numeric, attempt.text].filter((part) => part !== "").join("\n"),
    });
  };

  const selfGrade = (score) => {
    attempt.update({ phase: "scored", selfScore: score, needsSelfScore: false });
    finish(attempt, score, { answer: attempt.committedText });
  };

  return { ...attempt, band, delta, commit, selfGrade };
}
