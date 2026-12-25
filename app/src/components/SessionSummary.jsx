import { useDialog } from "../hooks/useDialog";
import { averageScore } from "../utils/scoreMath";
import ReviewPill from "./ReviewPill";
import DebriefNextSteps from "./practice/DebriefNextSteps";
import DebriefQuestion from "./practice/DebriefQuestion";
import TypeLabel from "./practice/TypeLabel";
import { accuracyText, isMiss, scoresByCategory, summaryText } from "./practice/debriefEntries";
import useCopyText from "./practice/useCopyText";

const COPY_LABELS = { copied: "Copied!", failed: "Copy failed" };
const NO_ENTRIES = [];
const NO_ACTIONS = [];

function Stat({ value, label }) {
  return (
    <div>
      <dd className="text-2xl font-bold font-headline text-on-surface leading-tight">{value}</dd>
      <dt className="text-xs text-on-surface-variant">{label}</dt>
    </div>
  );
}

/**
 * The case debrief.
 *
 * `questions`: first-attempt results, which alone set the average and accuracy.
 * `entries`: one per question from buildEntries, answered or not.
 * `nextCase`: from recommendNextCase, or null.
 * `actions`: extra next steps, `{ id, label, detail?, icon?, disabled?, onClick }`.
 * onClick receives `{ company, entries, questions }`.
 */
export default function SessionSummary({
  company,
  questions,
  entries = NO_ENTRIES,
  elapsedMinutes,
  onClose,
  onOpenQuestion,
  onRetryMisses,
  nextCase = null,
  onNextCase,
  actions = NO_ACTIONS,
}) {
  const { dialogRef, dialogProps } = useDialog({ onClose });
  const [copyStatus, copy] = useCopyText();

  const scored = questions ?? [];
  if (scored.length === 0 && entries.length === 0) return null;

  const accuracy = accuracyText(scored);
  const total = entries.length || scored.length;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 sm:p-4">
      <div
        ref={dialogRef}
        {...dialogProps}
        aria-label="Session summary"
        className="bg-surface-container-lowest sm:rounded-2xl shadow-xl w-full max-w-4xl max-sm:h-dvh sm:max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden"
      >
        <div className="px-4 sm:px-6 py-4 flex items-start justify-between gap-4 border-b border-outline-variant/50">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-on-surface">Session Summary</h2>
            <p className="text-sm text-on-surface-variant">
              {company.name}
              {company._scenarioName && `, ${company._scenarioName}`}
            </p>
          </div>
          <button
            onClick={() => copy(summaryText({ company, questions: scored, elapsedMinutes }))}
            className="min-h-10 px-3 shrink-0 text-sm font-semibold rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors"
          >
            <span aria-live="polite">{COPY_LABELS[copyStatus] ?? "Copy Summary"}</span>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-5 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <dl className="flex flex-wrap gap-x-8 gap-y-3">
              {scored.length > 0 && <Stat value={`${averageScore(scored).toFixed(1)}/5`} label="Average score" />}
              <Stat value={`${scored.length} of ${total}`} label="Questions scored" />
              {elapsedMinutes > 0 && (
                <Stat value={elapsedMinutes} label={elapsedMinutes === 1 ? "Minute" : "Minutes"} />
              )}
            </dl>
            {accuracy && (
              <p className="text-sm text-on-surface-variant">
                Numeric answers: <span className="font-semibold text-on-surface">{accuracy}</span>
              </p>
            )}
            <ReviewPill />
          </div>

          <DebriefNextSteps
            missCount={entries.filter(isMiss).length}
            onRetryMisses={onRetryMisses}
            nextCase={nextCase}
            onNextCase={onNextCase}
            actions={actions}
            context={{ company, entries, questions: scored }}
          />

          {entries.length > 0 ? (
            <section aria-label="Question by question">
              <h3 className="text-sm font-bold mb-2">Question by question</h3>
              <ol className="space-y-2">
                {entries.map((entry) => (
                  <DebriefQuestion key={entry.key} entry={entry} onOpen={onOpenQuestion} />
                ))}
              </ol>
            </section>
          ) : (
            <ul className="space-y-1.5">
              {scoresByCategory(scored).map(({ type, average }) => (
                <li key={type} className="flex items-center justify-between gap-2 text-sm">
                  <TypeLabel type={type} />
                  <span className="font-mono font-semibold">{average}/5</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-4 sm:px-6 py-3 flex justify-end border-t border-outline-variant/50">
          <button
            onClick={onClose}
            className="min-h-11 max-sm:w-full px-5 text-sm font-semibold rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
