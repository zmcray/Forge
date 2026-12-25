import { useEffect, useRef } from "react";
import { formatMoney } from "../../utils/addBackMath";
import EvidenceList from "./EvidenceList";
import RulingForm from "./RulingForm";

const LINE_LABELS = {
  revenue: "Revenue",
  cogs: "Cost of goods sold",
  sgaExpense: "SG&A",
  ownerComp: "Owner compensation",
  otherIncome: "Other income",
};

function placement(item, incomeStatement) {
  if (item.proForma) return "Pro forma: not in the reported year";
  const lines = item.lines.map((line) => `${LINE_LABELS[line]} (${formatMoney(incomeStatement[line].at(-1))})`);
  return `Sits in ${lines.join(" and ")}`;
}

const NAV_BUTTON =
  "min-h-11 px-4 text-sm font-semibold rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed";

/** One adjustment: the claim, its evidence, and the learner's ruling. */
export default function AdjustmentCard({ schedule, index, entry, company, focusOnMount, running, onRule, onGo }) {
  const heading = useRef(null);
  const { items, reported } = schedule;
  const item = items[index];

  useEffect(() => {
    if (focusOnMount) heading.current?.focus();
  }, [focusOnMount]);

  return (
    <section
      aria-labelledby="adjustment-title"
      className="bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-4 sm:p-5"
    >
      <p className="text-xs text-on-surface-variant">
        Item {index + 1} of {items.length}, {item.offSchedule ? "not on the seller's schedule" : "on the seller's schedule"}
      </p>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 mt-1">
        <h2
          id="adjustment-title"
          ref={heading}
          tabIndex={-1}
          className="text-lg font-bold font-headline text-on-surface scroll-mt-24 focus:outline-none"
        >
          {item.title}
        </h2>
        <p className="font-mono font-semibold text-on-surface">
          {item.offSchedule ? "No claim" : `Claimed ${formatMoney(item.claimed, { signed: true })}`}
        </p>
      </div>
      <p className="text-xs text-on-surface-variant mt-0.5">{placement(item, company.incomeStatement)}</p>
      <p className="text-sm text-on-surface mt-3">
        <span className="font-semibold">Seller:</span> {item.seller}
      </p>
      <h3 className="text-sm font-semibold text-on-surface mt-4 mb-2">Evidence</h3>
      <EvidenceList evidence={item.evidence} />
      <div className="mt-5 pt-4 border-t border-outline-variant/50">
        <RulingForm item={item} entry={entry} reported={reported} onChange={onRule} />
      </div>
      {/* Beside the bridge on wide screens; on a phone the bridge is a scroll away */}
      <p className="lg:hidden mt-4 text-sm text-on-surface">
        <span className="font-semibold">You so far:</span> {running}
      </p>
      <div className="flex justify-between gap-2 mt-5">
        <button onClick={() => onGo(index - 1)} disabled={index === 0} className={NAV_BUTTON}>Previous</button>
        <button onClick={() => onGo(index + 1)} disabled={index === items.length - 1} className={NAV_BUTTON}>
          Next item
        </button>
      </div>
    </section>
  );
}
