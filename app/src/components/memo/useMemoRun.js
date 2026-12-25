import { useEffect } from "react";
import { useScoringDispatch } from "../../contexts/ScoringContext";
import { dealAtomId } from "../../data/dealExercises";
import { hasScored } from "../../hooks/useConsultProgress";
import useMemoProgress, {
  finishMemo, isAwaitingGrade, reopenMemo, startSelfScore, submitMemo,
} from "../../hooks/useMemoProgress";
import { loadData } from "../../hooks/useScoring";
import { cancelGrade, ensureGrade, recordOnce, startGrade, useGrade } from "../../utils/gradeRunner";
import { memoToPlainText } from "../../utils/memoFormat";
import { gradeMemo } from "../../utils/memoGrade";
import { gradeToFeedback, overallSelfScore } from "../../utils/memoRubric";

const TYPE = "ic-memo";

/** One company's memo record plus grading that survives leaving the page. */
export default function useMemoRun(companyId) {
  const record = useMemoProgress().getRecord(companyId);
  const { addScore } = useScoringDispatch();
  const { phase, runId, memo } = record;
  const gradeKey = `memo/${companyId}/${runId}`;
  const job = useGrade(gradeKey);
  const payload = { companyId, memo };

  const finish = (result) =>
    recordOnce(gradeKey, () => {
      const finished = finishMemo(companyId, runId, result);
      if (!finished) return;
      const atomId = dealAtomId(TYPE, companyId);
      addScore({
        companyId,
        questionType: TYPE,
        atomType: TYPE,
        atomId,
        score: result.score,
        answer: memoToPlainText(finished.memo),
        feedback: result.grade ? gradeToFeedback(result.grade) : null,
        retry: finished.retry || hasScored(loadData().sessions, atomId),
      });
    });

  const options = { grade: gradeMemo, isPending: () => isAwaitingGrade(companyId, runId) };
  const onGraded = (grade) => finish({ score: grade.overall, grade });

  // A reload loses the request but not the submitted memo: send it again.
  useEffect(() => {
    if (phase === "grading") ensureGrade(gradeKey, payload, onGraded, options);
  });

  // The server refused the memo itself. Sending it again cannot help, editing can.
  const rejected = job?.status === "error" && job.error?.status === 400;
  useEffect(() => {
    if (rejected && phase === "grading") reopenMemo(companyId);
  }, [rejected, phase, companyId]);

  return {
    record,
    rejected: rejected && phase === "write",
    gradeError: phase === "grading" && !rejected && job?.status === "error" ? (job.error ?? true) : null,
    submit: () => submitMemo(companyId),
    retryGrading: () => startGrade(gradeKey, payload, onGraded, options),
    scoreYourself: () => {
      cancelGrade(gradeKey);
      startSelfScore(companyId);
    },
    editAgain: () => {
      cancelGrade(gradeKey);
      reopenMemo(companyId);
    },
    recordSelfScore: () => {
      const score = overallSelfScore(record.selfScores);
      if (score !== null) finish({ score });
    },
  };
}
