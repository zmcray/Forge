import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { COMPANIES } from "../../data/companies";
import { dealExercise } from "../../data/dealExercises";
import useAddBackProgress, { addBackStatus, restartAddBacks } from "../../hooks/useAddBackProgress";
import { formatMoney, gradeSchedule } from "../../utils/addBackMath";
import { formatMultiple, formatValue, getScoreChipClass } from "../../utils/format";
import DealBridgeNote from "../practice/DealBridgeNote";
import Icon from "../practice/Icon";
import ResultItem from "./ResultItem";

const { path } = dealExercise("add-back");
const price = (ebitda, multiple) => formatValue(ebitda * multiple, "$M");

function headline({ yours, supported, over, under, multiple }) {
  if (over === 0 && under === 0) return "You would pay for the earnings the evidence supports.";
  const gap = Math.round((yours - supported) * 1000) / 1000;
  if (gap === 0) return "Your total is right, but only because your mistakes cancel out.";
  return gap > 0
    ? `You would overpay by ${price(gap, multiple)}.`
    : `You would bid ${price(-gap, multiple)} too low and could lose the deal.`;
}

function Comparison({ grade }) {
  const columns = [
    ["Seller", grade.seller],
    ["You", grade.yours],
    ["Supported", grade.supported],
  ];
  return (
    <dl className="grid grid-cols-3 gap-2 sm:gap-3 mt-4">
      {columns.map(([label, ebitda]) => (
        <div
          key={label}
          className={`rounded-lg px-3 py-3 min-w-0 ${label === "Supported" ? "bg-secondary-container" : "bg-surface-container-low"}`}
        >
          <dt className="text-xs font-semibold text-on-surface-variant">{label}</dt>
          <dd className="mt-1">
            <span className="block text-base sm:text-xl font-bold font-headline text-on-surface">{formatMoney(ebitda)}</span>
            <span className="block text-xs text-on-surface-variant">Price {price(ebitda, grade.multiple)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ErrorTotal({ icon, tone, title, amount, multiple, effect, none }) {
  return (
    <div className="border border-outline-variant/50 rounded-lg p-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-on-surface">
        <Icon name={amount ? icon : "check_circle"} className={amount ? tone : "text-success"} />
        {title}
      </p>
      <p className="text-sm text-on-surface-variant mt-1">
        {amount ? `${formatMoney(amount)} of EBITDA, or ${price(amount, multiple)} of price. ${effect}` : none}
      </p>
    </div>
  );
}

function NextSteps({ companyId }) {
  const { getRecord } = useAddBackProgress();
  const start = COMPANIES.findIndex((c) => c.id === companyId);
  const next = [...COMPANIES.slice(start + 1), ...COMPANIES.slice(0, start)]
    .find((c) => addBackStatus(getRecord(c.id)) !== "finished");
  return (
    <div className="flex flex-wrap items-center gap-2 mt-6">
      {next && (
        <Link
          to={`${path}/${next.id}`}
          className="inline-flex items-center min-h-11 px-4 text-sm font-semibold rounded-lg bg-primary text-on-primary hover:opacity-90"
        >
          Next: {next.name}
        </Link>
      )}
      <button
        onClick={() => restartAddBacks(companyId)}
        className="min-h-11 px-4 text-sm font-semibold rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low"
      >
        Clear and try again
      </button>
      <p className="text-xs text-on-surface-variant">A second try is practice. Your first score stays.</p>
    </div>
  );
}

/** The committed schedule beside the supported one, item by item. */
export default function AddBackResults({ company, schedule, record, focusOnMount }) {
  const heading = useRef(null);
  const grade = gradeSchedule(schedule, record.rulings);
  const { rows, multiple, over, under, blanket } = grade;
  const correct = rows.filter((row) => row.verdict === "right").length;

  useEffect(() => {
    if (!focusOnMount) return;
    document.documentElement.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [focusOnMount]);

  return (
    <div className="mt-4 max-w-4xl">
      <section className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 ref={heading} tabIndex={-1} className="text-xl font-bold font-headline text-on-surface focus:outline-none">
            {headline(grade)}
          </h2>
          <span className={`text-sm font-semibold px-2.5 py-1 rounded whitespace-nowrap ${getScoreChipClass(record.score, { warnAt: 2 })}`}>
            <span className="sr-only">Score </span>{record.score}/5
          </span>
        </div>
        <Comparison grade={grade} />
        <p className="text-xs text-on-surface-variant mt-2">Adjusted EBITDA, priced at {formatMultiple(multiple)}.</p>
        <div className="grid gap-3 sm:grid-cols-2 mt-4">
          <ErrorTotal
            icon="trending_up"
            tone="text-error"
            title="Allowed too much"
            amount={over}
            multiple={multiple}
            effect="You would overpay by this much."
            none="Nothing. You would not overpay on any item."
          />
          <ErrorTotal
            icon="trending_down"
            tone="text-warning"
            title="Cut too much"
            amount={under}
            multiple={multiple}
            effect="Your bid is lower by this much, and a better-prepared buyer wins."
            none="Nothing. You gave the seller full credit where it was due."
          />
        </div>
        <p className="text-xs text-on-surface-variant mt-3">
          {correct} of {rows.length} rulings right. The score counts dollars, not items: you were{" "}
          {formatMoney(over + under)} wrong in total. The better of accepting everything or striking everything
          would be {formatMoney(blanket)} wrong and score 1.
        </p>
      </section>

      <div className="mt-4"><DealBridgeNote companyId={company.id} /></div>
      <h2 className="text-lg font-bold font-headline text-on-surface mt-6 mb-3">Item by item</h2>
      <ul className="space-y-3">
        {rows.map((row) => <ResultItem key={row.item.id} row={row} multiple={multiple} />)}
      </ul>
      <NextSteps companyId={company.id} />
    </div>
  );
}
