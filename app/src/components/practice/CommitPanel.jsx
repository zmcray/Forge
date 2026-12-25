import CommitInput from "../CommitInput";

/** Answer entry before the model answer is shown, with an optional hint. */
export default function CommitPanel({ attempt, question, inputMode, expected, canReveal, hintRef }) {
  const hintShown = attempt.phase === "hint";
  return (
    <div>
      {hintShown && (
        <div
          ref={hintRef}
          tabIndex={-1}
          className="scroll-mt-20 bg-warning-container border border-on-warning-container/20 rounded-lg p-3 mb-3 text-sm text-on-warning-container"
        >
          <span className="font-semibold">Hint:</span> {question.hint}
        </div>
      )}
      <CommitInput
        mode={inputMode}
        disabled={false}
        value={attempt.text}
        onChange={(text) => attempt.update({ text })}
        numericValue={attempt.numeric}
        onNumericChange={(numeric) => attempt.update({ numeric })}
        expected={expected}
      />
      <div className="flex flex-wrap gap-2 mt-3">
        <button
          onClick={attempt.commit}
          disabled={!canReveal}
          className={`min-h-10 px-4 text-sm font-semibold rounded-lg transition-colors ${canReveal ? "bg-primary text-on-primary hover:opacity-90" : "bg-surface-container-high text-on-surface-variant cursor-not-allowed"}`}
        >
          Reveal Answer
        </button>
        {!hintShown && (
          <button
            onClick={() => attempt.update({ phase: "hint" })}
            className="min-h-10 px-4 text-sm font-medium text-on-surface-variant border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors"
          >
            Show Hint
          </button>
        )}
      </div>
    </div>
  );
}
