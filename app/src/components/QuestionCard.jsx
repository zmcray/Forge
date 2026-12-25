import { useEffect, useRef } from "react";
import { QUESTION_TYPES } from "../data/questionTypes";
import { buildGradeRef } from "../utils/buildCompanyContext";
import { getScoreChipClass } from "../utils/format";
import { BAND_SCORES, getExpected, gradeNumeric } from "../utils/expectedAnswer";
import { questionKey } from "../utils/questionIds";
import CommitInput from "./CommitInput";
import { MAX_ANSWER_LENGTH } from "../utils/answerLimits";
import CommitPanel from "./practice/CommitPanel";
import RevealPanel from "./practice/RevealPanel";
import SelfScore from "./practice/SelfScore";
import TypeLabel from "./practice/TypeLabel";
import useKeyboardShortcuts from "../hooks/useKeyboardShortcuts";
import useCardAttempt from "../hooks/useCardAttempt";

/** `takeFocus` moves focus to the card on mount, for screens that swap cards. */
export default function QuestionCard({ question, index, onScore, companyContext, company, draftKey, takeFocus = false }) {
  const cardRef = useRef(null);
  const typeInfo = QUESTION_TYPES[question.type];
  const isQuantitative = typeInfo.inputMode === "quantitative";
  const atom = {
    atomId: question.id ?? null,
    atomType: question.id ? "company-question" : null,
  };

  const attempt = useCardAttempt({
    draftKey,
    questionId: questionKey(question, index),
    payload: isQuantitative
      ? null
      : (userAnswer) => ({
          userAnswer,
          modelAnswer: question.answer,
          questionText: question.q,
          questionType: question.type,
          companyContext: companyContext || "",
          ...buildGradeRef(company),
        }),
    // Auto-score using the LLM's score
    onGraded: (data, committed) =>
      onScore(question.type, data.score, {
        ...atom,
        delta: null,
        unit: null,
        aiScore: data.score,
        feedback: {
          strengths: data.strengths ?? [],
          gaps: data.gaps ?? [],
          suggestion: data.suggestion ?? "",
        },
        answer: committed.committedText,
        retry: committed.retry,
      }),
  });
  const { phase, selfScore, committedText, committedNumeric, llmError } = attempt;

  const expected = isQuantitative ? getExpected(question) : null;
  const grade =
    expected && committedNumeric !== null ? gradeNumeric(committedNumeric, expected) : null;

  const handleSelfScore = (n) => {
    attempt.update({ phase: "scored", selfScore: n, needsSelfScore: false });
    onScore(question.type, n, {
      ...atom,
      delta: grade?.delta ?? null,
      unit: grade ? expected.unit : null,
      band: grade?.band ?? null,
      feedback: null,
      answer: [committedNumeric, committedText].filter((part) => part !== null && part !== "").join("\n"),
      retry: attempt.retried,
    });
  };

  // Keyboard shortcuts, scoped to this card: Enter reveals a committable answer
  // (also from the numeric input); 1-5 self-scores when the self-score UI is
  // showing (quantitative always, qualitative only on LLM failure).
  const hasValidInput = isQuantitative
    ? attempt.numeric !== null && !isNaN(attempt.numeric)
    : attempt.text.trim().length >= CommitInput.MIN_QUALITATIVE_CHARS &&
      attempt.text.length <= MAX_ANSWER_LENGTH;
  const isCommitting = phase === "commit" || phase === "hint";
  const canReveal = isCommitting && hasValidInput;
  const canSelfScore = phase === "reveal" && Boolean(isQuantitative || llmError);
  useKeyboardShortcuts({
    scopeRef: cardRef,
    enabled: canReveal || canSelfScore,
    onReveal: canReveal ? attempt.commit : null,
    onScore: canSelfScore ? handleSelfScore : null,
  });

  useEffect(() => {
    if (takeFocus) cardRef.current.focus({ preventScroll: true });
  }, [takeFocus]);

  return (
    <div
      ref={cardRef}
      tabIndex={-1}
      role="group"
      aria-label={`Question ${index + 1}, ${typeInfo.label}`}
      className="bg-surface-container-lowest border border-outline-variant/50 rounded-lg overflow-hidden mb-4 focus:outline-none"
    >
      <div className="px-4 py-3 flex items-center justify-between gap-3 border-b border-outline-variant/30">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <TypeLabel type={question.type} />
          <span className="text-xs text-on-surface-variant">Question {index + 1}</span>
        </div>
        {selfScore !== null && (
          <div
            className={`text-sm font-semibold px-2 py-0.5 rounded whitespace-nowrap ${getScoreChipClass(selfScore, { warnAt: 2 })}`}
          >
            {selfScore}/5{!isQuantitative && attempt.llmResult && " AI"}
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-on-surface font-medium mb-3">{question.q}</p>

        {isCommitting ? (
          <CommitPanel
            attempt={attempt}
            question={question}
            inputMode={typeInfo.inputMode}
            expected={expected}
            canReveal={hasValidInput}
          />
        ) : (
          <RevealPanel
            attempt={attempt}
            question={question}
            expected={expected}
            isQuantitative={isQuantitative}
          >
            {canSelfScore && (
              <SelfScore
                band={grade?.band}
                suggested={grade ? BAND_SCORES[grade.band] : null}
                onScore={handleSelfScore}
              />
            )}
            {phase === "scored" && (
              <button
                onClick={attempt.restart}
                className="min-h-10 px-4 text-sm font-medium text-on-surface-variant border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors"
              >
                Try Again
              </button>
            )}
          </RevealPanel>
        )}
      </div>
    </div>
  );
}
