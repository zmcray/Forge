import { useId } from "react";
import useFocusOnChange from "../../hooks/useFocusOnChange";
import SolutionPanel from "./SolutionPanel";

const MIN_CHARS = 30;

/** The key insight, shown only after the learner commits their own reading. The parent keeps the draft. */
export default function ComparisonInsight({ insight, answer, draft, onDraftChange, onCommit }) {
  const inputId = useId();
  const revealed = answer !== null;
  const insightRef = useFocusOnChange(revealed);
  const ready = draft.trim().length >= MIN_CHARS;

  if (revealed) {
    return (
      <div ref={insightRef} tabIndex={-1} role="group" aria-label="Key insight" className="mb-8 grid gap-3 md:grid-cols-2 scroll-mt-20 rounded-lg outline-offset-4">
        <div className="bg-surface-container-low border border-outline-variant/40 rounded-lg p-3 text-sm">
          <p className="font-semibold text-on-surface-variant text-xs uppercase tracking-wide mb-1">
            Your Reading
          </p>
          <p className="text-on-surface whitespace-pre-wrap">{answer}</p>
        </div>
        <SolutionPanel title="Key Insight">{insight}</SolutionPanel>
      </div>
    );
  }

  return (
    <div className="mb-8 border border-outline-variant/40 rounded-lg p-4">
      <label htmlFor={inputId} className="block text-sm font-medium text-on-surface mb-2">
        Commit first: in a sentence or two, what explains the difference between these companies?
      </label>
      <textarea
        id={inputId}
        value={draft}
        onChange={(e) => onDraftChange(e.target.value)}
        placeholder="Your reading of the numbers..."
        className="w-full min-h-[80px] text-sm text-on-surface bg-surface-container-lowest border border-outline-variant rounded-lg p-3 resize-y focus:outline-none focus:border-primary placeholder:text-on-surface-variant"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onCommit(draft.trim())}
          disabled={!ready}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${ready ? "bg-primary text-on-primary hover:opacity-90" : "bg-surface-container-high text-on-surface-variant cursor-not-allowed"}`}
        >
          Reveal Key Insight
        </button>
        <span className="text-xs text-on-surface-variant">
          {draft.trim().length}/{MIN_CHARS} characters minimum
        </span>
      </div>
    </div>
  );
}
