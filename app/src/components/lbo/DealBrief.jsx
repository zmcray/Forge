import { formatPercent } from "../../utils/format";
import { money, multiple } from "../../utils/lboLines";

const points = (step) => {
  if (step === 0) return "held flat";
  return `${step > 0 ? "up" : "down"} ${Math.abs(step)} points a year`;
};

function sections(a) {
  return [
    ["The business", [
      ["Revenue, last year", money(a.revenue)],
      ["Adjusted EBITDA, last year", money(a.ebitda)],
    ]],
    ["The purchase", [
      ["Entry multiple", `${multiple(a.entryMultiple)} adjusted EBITDA`],
      ["Transaction fees", `${a.transactionFee}% of price`],
      ["Financing fee", `${a.financingFee}% of debt`],
      ["Minimum cash, funded at close", money(a.minCash)],
    ]],
    ["The debt", [
      ["One tranche", `${multiple(a.leverage)} adjusted EBITDA`],
      ["Interest rate", `${a.interestRate}%`],
      ["Repayment", "100% cash sweep"],
    ]],
    ["The projection", [
      ["Revenue growth", `${a.growth}% a year`],
      ["EBITDA margin", `${formatPercent((a.ebitda / a.revenue) * 100)}, ${points(a.marginStep)}`],
      ["D&A", `${a.da}% of revenue`],
      ["Capex", `${a.capex}% of revenue`],
      ["Working capital", `${a.workingCapital}% of revenue change`],
      ["Tax rate", `${a.taxRate}%`],
    ]],
    ["The exit", [
      ["Hold", `${a.years} years`],
      ["Exit multiple", `${multiple(a.exitMultiple)} year ${a.years} EBITDA`],
      ["IRR hurdle (yearly return you need)", `${a.hurdle}%`],
    ]],
  ];
}

const CONVENTIONS = [
  "The purchase is cash-free and debt-free, so the price is the enterprise value.",
  "Year 1 is the first full year after close. Growth and margin changes start then.",
  "Interest is charged on each year's opening debt. Cash earns nothing.",
  "Cash flows land at year end. All free cash flow repays debt, and once debt is zero it builds as cash.",
  "Minimum cash stays in the business and counts as yours at exit.",
  "Growth in revenue uses working capital. A fall in revenue releases it.",
  "Fees are not tax-deductible. A year with a loss pays no tax.",
];

/** Everything the prompt gives you, and nothing it does not. */
export default function DealBrief({ inputs, setup }) {
  return (
    <div className="@container">
      <p className="text-sm text-on-surface mb-4 max-w-prose">{setup}</p>
      <div className="gap-x-8 @xl:columns-2">
        {sections(inputs).map(([title, rows]) => (
          <section key={title} className="mb-4 break-inside-avoid">
            <h3 className="text-sm font-bold text-on-surface">{title}</h3>
            <dl>
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-1.5 text-sm border-b border-outline-variant/50">
                  <dt className="text-on-surface-variant">{label}</dt>
                  <dd className="font-semibold text-on-surface text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <section className="break-inside-avoid">
          <h3 className="text-sm font-bold text-on-surface mb-1">Rules for this model</h3>
          <ul className="list-disc pl-4 space-y-1 text-sm text-on-surface-variant">
            {CONVENTIONS.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
