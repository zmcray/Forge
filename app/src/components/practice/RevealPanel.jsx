import DeltaDisplay from "../DeltaDisplay";
import KeywordFeedback from "../KeywordFeedback";
import { LLMGrading, LLMFeedbackSkeleton } from "../LLMFeedback";
import AnswerComparison from "./AnswerComparison";

/**
 * Everything shown once an answer is committed: the comparison, then the AI
 * grade, its loading state, or the self-check list when grading is unavailable.
 */
export default function RevealPanel({ attempt, question, expected, isQuantitative, resultRef, children }) {
  const { committedNumeric, committedText, llmResult, llmLoading, llmError } = attempt;
  const showFactors =
    !isQuantitative && !llmLoading && !llmResult && question.keywords && committedText;

  const label = attempt.phase === "scored" ? `Result, scored ${attempt.selfScore} of 5` : "Result";

  return (
    <div ref={resultRef} tabIndex={-1} role="group" aria-label={label} className="scroll-mt-20 rounded-lg outline-offset-4">
      {isQuantitative && (
        <DeltaDisplay committedNumeric={committedNumeric} modelExtracted={expected} />
      )}
      <AnswerComparison
        question={question}
        expected={expected}
        numeric={isQuantitative ? committedNumeric : null}
        text={committedText}
      />
      {!isQuantitative && llmLoading && <LLMFeedbackSkeleton />}
      {!isQuantitative && llmResult && <LLMGrading result={llmResult} />}
      {showFactors && (
        <>
          {llmError && (
            <p className="text-sm text-on-surface-variant mb-2">
              {llmError?.userMessage ?? "AI grading unavailable."} Score this one yourself.
            </p>
          )}
          <KeywordFeedback text={committedText} keywords={question.keywords} />
        </>
      )}
      {children}
    </div>
  );
}
