import { Link } from "react-router-dom";
import { COMPANIES } from "../../data/companies";
import { dealExercise } from "../../data/dealExercises";
import { askingPrice } from "../../data/memoCases";
import useMemoProgress, { memoStatus } from "../../hooks/useMemoProgress";
import { formatCurrency, formatValue, getScoreChipClass } from "../../utils/format";

const STATUS = {
  new: ["Not started", "Write the memo"],
  started: ["In progress", "Resume"],
  submitted: ["Submitted, not scored", "Open"],
  finished: ["Finished", "Review results"],
  again: ["Scored, page cleared", "Write it again"],
};

function MemoCard({ company, record }) {
  const [label, action] = STATUS[memoStatus(record)];
  const ask = askingPrice(company);
  return (
    <Link
      to={`/memo/${company.id}`}
      className="flex flex-col h-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-4 hover:border-primary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span className="text-xs text-on-surface-variant">{company.industry}</span>
      <h2 className="text-base font-bold text-on-surface mt-0.5">{company.name}</h2>
      <p className="text-sm text-on-surface-variant mt-2 mb-4">
        {formatCurrency(company.revenue)} revenue, asking {formatValue(ask.ev, "$M")} ({formatValue(ask.multiple, "x")})
      </p>
      <span className="mt-auto flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="flex items-center gap-2 text-on-surface-variant">
          {label}
          {record.firstScore !== null && (
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${getScoreChipClass(record.firstScore)}`}>
              {record.firstScore}/5
            </span>
          )}
        </span>
        <span className="font-semibold text-primary">{action}</span>
      </span>
    </Link>
  );
}

/** Pick a company to write the memo on. `notFound` explains a bad link. */
export default function MemoList({ notFound = false }) {
  const { getRecord } = useMemoProgress();
  const { title, description, minutes } = dealExercise("ic-memo");
  return (
    <div className="max-w-7xl">
      <h1 className="text-3xl font-extrabold font-headline text-on-surface tracking-tight">{title}</h1>
      <p className="text-sm text-on-surface-variant mt-1 mb-6 max-w-prose">
        {description} About {minutes} minutes. It works best after the practice case, when your answers sit beside the page.
      </p>
      {notFound && (
        <p role="status" className="mb-4 rounded-lg bg-warning-container text-on-warning-container text-sm px-4 py-3">
          There is no memo for that company. Pick one of these instead.
        </p>
      )}
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {COMPANIES.map((company) => (
          <li key={company.id}>
            <MemoCard company={company} record={getRecord(company.id)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
