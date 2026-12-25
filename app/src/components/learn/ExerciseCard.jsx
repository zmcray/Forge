import CommitInput from "../CommitInput";
import DeltaDisplay from "../DeltaDisplay";
import { LLMGrading, LLMFeedbackSkeleton } from "../LLMFeedback";
import useFocusOnChange from "../../hooks/useFocusOnChange";
import useLearnAttempt from "../../hooks/useLearnAttempt";
import { MAX_ANSWER_LENGTH } from "../../utils/answerLimits";
import { BAND_CHIP_COLORS, BAND_LABELS, getScoreChipClass } from "../../utils/format";

const chip = "text-xs font-bold px-2 py-0.5 rounded";

function SelfScore({ error, onScore }) {
  return (
    <div className="mb-3">
      <p className="text-sm text-on-surface mb-2">
        {error?.userMessage ?? "AI grading unavailable."} Compare your answer with the one below and
        score yourself.
      </p>
      <div className="flex gap-2" role="group" aria-label="Score yourself from 1 to 5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onScore(n)}
            className="w-10 h-10 rounded-lg border-2 border-outline-variant text-on-surface font-semibold hover:border-primary hover:bg-primary/10 transition-colors"
          >
            {n}
          </button>
        ))}
      </div>
      <p className="text-xs text-on-surface-variant mt-1">
        1 = off the mark, 3 = right direction, 5 = nailed it
      </p>
    </div>
  );
}

/**
 * The commit-first exercise used across Learn: write or enter an answer, reveal
 * the solution (`children`), see the grade. `expected` makes it numeric; give
 * `payload(userAnswer)` for a written one. `renderBand` overrides how a numeric
 * band reads in the header. Mount with a `key` when the atom can change.
 */
export default function ExerciseCard({
  atomId, atomType, questionType, payload, expected, onAttempted, onOpenChat,
  title = "Exercise", headerClass = "bg-secondary-container text-on-surface",
  prompt, revealLabel = "Reveal Answer", canRetry = true,
  renderBand = (band) => ({ label: BAND_LABELS[band], classes: BAND_CHIP_COLORS[band] }),
  children,
}) {
  const attempt = useLearnAttempt({
    atomId, atomType, questionType, payload, expected, onAttempted,
  });
  const { phase, selfScore, llmResult, llmLoading, llmError, committedText, committedNumeric } =
    attempt;

  // An AI grade lands in a result that already has focus, so it is not a move.
  const focusRef = useFocusOnChange(llmResult ? "reveal" : phase);
  const result = phase === "scored" ? `Result, scored ${selfScore} of 5` : "Result";

  const canCommit = expected
    ? attempt.numeric !== null
    : attempt.text.trim().length >= CommitInput.MIN_QUALITATIVE_CHARS &&
      attempt.text.length <= MAX_ANSWER_LENGTH;
  const answering = phase === "commit";
  const bandChip = !answering && attempt.band ? renderBand(attempt.band) : null;

  return (
    <div className="border border-outline-variant/40 rounded-lg overflow-hidden my-3">
      <div className={`px-4 py-2 min-h-10 flex flex-wrap items-center justify-between gap-2 ${headerClass}`}>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{title}</span>
          {attempt.retry && <span className="text-xs">Practice run, not recorded</span>}
          {bandChip && <span className={`${chip} ${bandChip.classes}`}>{bandChip.label}</span>}
          {phase === "scored" && (
            <span className={`${chip} ${getScoreChipClass(selfScore)}`}>
              {selfScore}/5{llmResult ? " AI" : ""}
            </span>
          )}
        </div>
        {phase === "scored" && canRetry && (
          <button
            type="button"
            onClick={attempt.restart}
            className="text-xs font-semibold underline underline-offset-2 hover:opacity-80 py-1"
          >
            Try Again
          </button>
        )}
      </div>

      <div className="p-4 bg-surface-container-lowest">
        <p ref={answering ? focusRef : null} tabIndex={-1} className="text-on-surface font-medium mb-3 scroll-mt-20">
          {prompt}
        </p>

        {answering ? (
          <>
            <CommitInput
              mode={expected ? "quantitative" : "qualitative"}
              disabled={false}
              value={attempt.text}
              onChange={(text) => attempt.update({ text })}
              numericValue={attempt.numeric}
              onNumericChange={(numeric) => attempt.update({ numeric })}
              expected={expected}
            />
            <button
              type="button"
              onClick={attempt.commit}
              disabled={!canCommit}
              className={`mt-3 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${canCommit ? "bg-primary text-on-primary hover:opacity-90" : "bg-surface-container-high text-on-surface-variant cursor-not-allowed"}`}
            >
              {revealLabel}
            </button>
          </>
        ) : (
          <div ref={focusRef} tabIndex={-1} role="group" aria-label={result} className="scroll-mt-20 rounded-lg outline-offset-4">
            {expected && (
              <DeltaDisplay committedNumeric={committedNumeric} modelExtracted={expected} />
            )}
            {committedText && (
              <div className="bg-surface-container-low border border-outline-variant/30 rounded-lg p-3 mb-3 text-sm">
                <span className="font-semibold text-on-surface-variant text-xs uppercase">
                  Your Answer
                </span>
                <p className="mt-1 text-on-surface whitespace-pre-wrap">{committedText}</p>
              </div>
            )}

            <div role="status">
              {llmLoading && <LLMFeedbackSkeleton />}
              {llmResult && <LLMGrading result={llmResult} />}
            </div>
            {phase === "reveal" && attempt.needsSelfScore && (
              <SelfScore error={llmError} onScore={attempt.selfGrade} />
            )}
            {llmResult && onOpenChat && (
              <button
                type="button"
                onClick={() => onOpenChat({ llmResult })}
                className="flex items-center gap-1.5 text-sm font-medium text-primary hover:opacity-80 transition-opacity mb-3"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-base">chat</span>
                Want to dig deeper? Chat about your gaps
              </button>
            )}
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
