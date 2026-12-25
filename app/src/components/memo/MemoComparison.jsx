import { memoCase, pricePosition, rangeText } from "../../data/memoCases";
import { MEMO_SECTIONS, RECOMMENDATIONS, priceLabel, priceLine } from "../../utils/memoFormat";
import { CARD } from "./styles";

const POSITION = {
  below: "Your price is below this range. The seller needs a reason to take it.",
  inside: "Your price is inside this range.",
  above: "Your price is above this range. The memo has to show what pays for the extra.",
};

function Row({ title, yours, reference }) {
  return (
    <section className="p-4 sm:p-5">
      <h3 className="text-sm font-bold text-on-surface mb-2">{title}</h3>
      <div className="grid gap-3 md:grid-cols-2 items-start text-sm">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-on-surface-variant mb-1">Your memo</p>
          <div className="text-on-surface-variant whitespace-pre-wrap break-words">{yours}</div>
        </div>
        <div className="min-w-0 bg-secondary-container rounded-lg p-3">
          <p className="text-xs font-semibold text-on-secondary-container mb-1">A strong memo</p>
          <div className="text-on-surface">{reference}</div>
        </div>
      </div>
    </section>
  );
}

/** The learner's memo beside the reference, section by section. Only after committing. */
export default function MemoComparison({ company, memo }) {
  const reference = memoCase(company.id);
  const position = pricePosition(reference, memo.ev);
  return (
    <section aria-labelledby="memo-comparison">
      <h2 id="memo-comparison" className="text-lg font-bold text-on-surface">Compare with a strong memo</h2>
      <p className="text-sm text-on-surface-variant mt-1 mb-3 max-w-prose">
        One good answer, not the only one. {reference.otherCall}
      </p>
      <div className={`${CARD} divide-y divide-outline-variant/50`}>
        <Row
          title="Recommendation"
          yours={RECOMMENDATIONS[memo.recommendation]}
          reference={
            <>
              <p className="font-semibold">{RECOMMENDATIONS[reference.recommendation]}</p>
              <p className="mt-1">{reference.call}</p>
            </>
          }
        />
        <Row
          title={priceLabel(memo)}
          yours={priceLine(memo)}
          reference={
            <>
              <p>
                {reference.recommendation === "pass" ? "Worth reopening at " : "Defensible range: "}
                {rangeText(reference)}.
              </p>
              {position && <p className="mt-1 font-semibold">{POSITION[position]}</p>}
            </>
          }
        />
        {MEMO_SECTIONS.map(({ key, title }) => (
          <Row
            key={key}
            title={title}
            yours={memo.sections[key]}
            reference={
              <ul className="list-disc pl-4 space-y-1">
                {reference.covers[key].map((point) => <li key={point}>{point}</li>)}
              </ul>
            }
          />
        ))}
      </div>
    </section>
  );
}
