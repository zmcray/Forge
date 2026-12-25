import { formatCurrency, formatDataPoint, formatPercent } from "../utils/format";
import { DIFFICULTY_LABELS } from "../data/companies";

const DIFFICULTY_STYLES = {
  1: "bg-tertiary-container text-on-tertiary-container",
  2: "bg-secondary-container text-on-secondary-container",
  3: "bg-warning-container text-on-warning-container",
};

const CHIP = "shrink-0 text-xs font-medium px-2 py-0.5 rounded-full";

/** Difficulty until the case is started, then how far it got. */
function StatusChip({ company, progress }) {
  const total = company.questions.length;
  if (progress) {
    const answered = Math.min(progress.answered, total);
    return (
      <span className={`${CHIP} bg-surface-container-high text-on-surface`}>
        {answered === total ? "Done" : `${answered} of ${total}`}, avg {progress.avg.toFixed(1)}
      </span>
    );
  }
  if (!company.difficulty) return null;
  return <span className={`${CHIP} ${DIFFICULTY_STYLES[company.difficulty]}`}>{DIFFICULTY_LABELS[company.difficulty]}</span>;
}

/**
 * Compact case card: the whole card is the button.
 * `progress` is the case's entry from scoreMath.caseProgress, if any.
 */
export default function CompanyCard({ company, progress, onSelect }) {
  const { keyMetrics, questions } = company;
  const metrics = [
    ["Revenue", formatCurrency(company.revenue)],
    ["Adj. EBITDA", formatDataPoint(keyMetrics.adjustedEbitda, "keyMetrics.adjustedEbitda")],
    ["Margin", formatPercent(keyMetrics.adjustedEbitdaMargin)],
    ["Growth", formatPercent(keyMetrics.revenueGrowth, { signed: true })],
  ];

  return (
    <button
      onClick={() => onSelect(company)}
      className="w-full h-full text-left bg-surface-container-lowest border border-outline-variant/40 rounded-xl px-4 py-3 flex flex-col gap-2 hover:border-primary transition-colors"
    >
      <div className="flex items-start justify-between gap-3 w-full">
        <div className="min-w-0">
          <h4 className="text-base font-bold font-headline text-on-surface leading-snug">{company.name}</h4>
          <p className="text-xs text-on-surface-variant mt-0.5 truncate">{questions.length} questions, {company.industry}</p>
        </div>
        <StatusChip company={company} progress={progress} />
      </div>

      <dl className="grid grid-cols-4 gap-2 w-full mt-auto">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-on-surface-variant whitespace-nowrap">{label}</dt>
            <dd className={`text-sm font-bold tabular-nums ${label === "Growth" && keyMetrics.revenueGrowth < 0 ? "text-error" : "text-on-surface"}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </button>
  );
}
