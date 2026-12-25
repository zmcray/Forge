import { formatCurrency, formatMultiple, STATUS_CHIP_COLORS } from "../../utils/format";
import PracticeLinks from "./PracticeLinks";

const CONSTRAINT_LABELS = {
  revenueCAGR: (max) => `revenue CAGR at or below ${max}%`,
  marginExpansion: (max) => `margin expansion at or below ${max} bps`,
  multipleExpansion: (max) => `multiple expansion at or below ${formatMultiple(max)}`,
  debtPaydown: (max) => `debt paydown at or below ${formatCurrency(max)}`,
};

export default function BridgeExercise({ exerciseTarget, userMoic, onCheck, lastResult, relatedQuestions }) {
  const handleSubmit = () => {
    onCheck();
  };

  return (
    <div className="border border-outline-variant/40 rounded-lg overflow-hidden">
      <div className="bg-primary-container text-on-primary-container px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Exercise</span>
          <span className="text-xs font-mono">Target: {formatMultiple(exerciseTarget.moic)} MOIC</span>
        </div>
        {lastResult && (
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded ${lastResult.passed ? STATUS_CHIP_COLORS.success : STATUS_CHIP_COLORS.error}`}
          >
            {lastResult.passed ? "PASSED" : "MISS"}
          </span>
        )}
      </div>
      <div className="p-4 bg-surface-container-lowest">
        <p className="text-on-surface font-medium mb-3">{exerciseTarget.prompt}</p>

        <div className="flex items-baseline justify-between mb-4 pt-3 border-t border-outline-variant/30">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-on-surface-variant">
              Your MOIC
            </div>
            <div className="text-2xl font-bold font-mono text-on-surface">
              {formatMultiple(userMoic, { decimals: 2 })}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-on-surface-variant">
              Target
            </div>
            <div className="text-2xl font-bold font-mono text-on-surface-variant">
              {formatMultiple(exerciseTarget.moic, { decimals: 2 })}
            </div>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          className="w-full px-3 py-2 text-sm font-semibold rounded-lg bg-primary text-on-primary hover:opacity-90 transition-colors"
        >
          Check My Answer
        </button>

        {lastResult && (
          <div
            className={`mt-3 rounded-lg p-3 text-sm ${lastResult.passed ? "bg-tertiary-container border border-on-tertiary-container/30 text-on-tertiary-container" : "bg-error-container/30 border border-on-error-container/20 text-on-surface"}`}
          >
            {lastResult.passed ? (
              <p>
                Hit it. Your MOIC of {formatMultiple(lastResult.userMoic, { decimals: 2 })}{" "}
                {lastResult.delta > 0.05 ? "beats" : "meets"} the {formatMultiple(lastResult.targetMoic)} target.
              </p>
            ) : lastResult.brokenConstraints.length > 0 ? (
              <p>
                You are at {formatMultiple(lastResult.userMoic, { decimals: 2 })}, but the exercise limits you to{" "}
                {lastResult.brokenConstraints
                  .map(({ key, max }) => CONSTRAINT_LABELS[key](max))
                  .join(" and ")}
                . Bring that back inside the limit and find another route.
              </p>
            ) : (
              <p>
                You are at {formatMultiple(lastResult.userMoic, { decimals: 2 })} vs the {formatMultiple(lastResult.targetMoic)} target.
                Gap: {formatMultiple(Math.abs(lastResult.delta), { decimals: 2 })}. Adjust the sliders and try again.
              </p>
            )}
            <p className="mt-2 text-xs opacity-90">
              <span className="font-semibold uppercase tracking-wide">Hint:</span> {exerciseTarget.hint}
            </p>
          </div>
        )}

        {relatedQuestions?.length > 0 && (
          <div className="mt-4 pt-3 border-t border-outline-variant/30">
            <div className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1.5">
              Keep Going
            </div>
            <PracticeLinks links={relatedQuestions} />
          </div>
        )}
      </div>
    </div>
  );
}
