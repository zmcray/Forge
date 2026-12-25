import { QUESTION_TYPES } from "../../data/questionTypes";
import { getScoreChipClass } from "../../utils/format";

function statusOf(entry) {
  if (entry.retrying) return { short: "Retry", long: "ready to retry" };
  switch (entry.status) {
    case "draft":
      return { short: "Draft", long: "draft, not submitted" };
    case "grading":
      return { short: "Grading", long: "grading" };
    case "unscored":
      return { short: "Score", long: "needs your score" };
    case "scored":
      return {
        short: `${entry.score}/5`,
        long: `scored ${entry.score} of 5`,
        tone: getScoreChipClass(entry.score, { warnAt: 2 }),
      };
    default:
      return { short: "Open", long: "not answered" };
  }
}

/** Progress and direct jump: one button per question, showing where it stands. */
export default function QuestionNav({ entries, currentIndex, onSelect, title, onShowAll }) {
  return (
    <nav aria-label="Questions" className="mb-3">
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <h2 className="text-sm font-bold text-on-surface">{title}</h2>
        <div className="flex items-baseline gap-3 text-xs text-on-surface-variant">
          {onShowAll && (
            <button onClick={onShowAll} className="font-semibold text-on-surface underline underline-offset-2">
              Show all
            </button>
          )}
          <span className="font-semibold whitespace-nowrap">
            {currentIndex + 1} of {entries.length}
          </span>
        </div>
      </div>
      <ol className="flex gap-1.5">
        {entries.map((entry, i) => {
          const { short, long, tone } = statusOf(entry);
          const isCurrent = i === currentIndex;
          const type = QUESTION_TYPES[entry.question.type]?.label;
          return (
            <li key={entry.key} className="flex-1 min-w-0 max-w-24">
              <button
                onClick={() => onSelect(entry.key)}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`Go to question ${entry.number}: ${type}, ${long}`}
                title={type}
                className={`w-full min-h-12 rounded-lg border-2 flex flex-col items-center justify-center gap-0.5 transition-colors ${isCurrent ? "border-primary" : "border-transparent hover:border-outline-variant"} ${tone ?? "bg-surface-container-high text-on-surface-variant"}`}
              >
                <span className="text-sm font-bold leading-none">{entry.number}</span>
                <span className="text-[11px] leading-none">{short}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
