import MemoPage from "./MemoPage";
import { CARD, PHASE_HEADING, PRIMARY, QUIET, SECONDARY } from "./styles";

/** The submitted memo while it is graded, or the ways forward when grading failed. */
export default function MemoGrading({ company, record, error, onRetry, onSelfScore, onEdit, headingRef }) {
  const { memo, submittedAt } = record;
  return (
    <div className="space-y-4">
      <div className={`${CARD} p-4 sm:p-6`}>
        <h2 ref={headingRef} tabIndex={-1} className={PHASE_HEADING}>Memo submitted</h2>
        {error ? (
          <div role="alert">
            <p className="text-sm text-on-surface mt-1">
              {error.status === 429
                ? "Too many grading requests. Wait a minute, then try again. Your memo is saved."
                : "The AI grader did not answer. Your memo is saved."}
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              <button onClick={onRetry} className={PRIMARY}>Try grading again</button>
              <button onClick={onSelfScore} className={SECONDARY}>Score it myself</button>
              <button onClick={onEdit} className={QUIET}>Edit the memo</button>
            </div>
          </div>
        ) : (
          <p role="status" className="text-sm text-on-surface-variant mt-1 animate-pulse">
            Grading against the rubric. This can take 30 seconds.
          </p>
        )}
      </div>
      <div className={`${CARD} p-4 sm:p-6`}>
        <MemoPage company={company} memo={memo} submittedAt={submittedAt} />
      </div>
    </div>
  );
}
