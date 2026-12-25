import { MEMO_SECTIONS, RECOMMENDATIONS, priceLabel, priceLine } from "../../utils/memoFormat";

const dateText = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/** The memo as its reader sees it: on screen while it is graded, and on paper. */
export default function MemoPage({ company, memo, submittedAt }) {
  return (
    <article aria-label="Your memo" className="memo-page text-sm text-on-surface">
      <header className="border-b border-outline-variant pb-3 mb-3">
        <p className="text-xs text-on-surface-variant">Investment committee memo</p>
        <h2 className="text-xl font-bold">{company.name}</h2>
        <p className="text-xs text-on-surface-variant">
          {company.industry}
          {submittedAt && `, ${dateText(submittedAt)}`}
        </p>
      </header>
      <dl className="mb-3 space-y-0.5">
        <div>
          <dt className="inline font-bold">Recommendation: </dt>
          <dd className="inline">{RECOMMENDATIONS[memo.recommendation]}</dd>
        </div>
        <div>
          <dt className="inline font-bold">{priceLabel(memo)}: </dt>
          <dd className="inline">{priceLine(memo)}</dd>
        </div>
      </dl>
      {MEMO_SECTIONS.map(({ key, title }) => (
        <section key={key} className="mt-3">
          <h3 className="font-bold">{title}</h3>
          <p className="whitespace-pre-wrap break-words mt-0.5">{memo.sections[key].trim()}</p>
        </section>
      ))}
    </article>
  );
}
