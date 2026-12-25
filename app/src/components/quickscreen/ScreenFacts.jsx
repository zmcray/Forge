import { formatCurrency, formatDataPoint, formatMultiple, formatPercent } from "../../utils/format";
import { QUICK_SCREENS, screenPrice } from "../../data/quickScreen";

const pct0 = (v) => formatPercent(v, { decimals: 0 });
// Reported EBITDA the year before, built up from net income.
const priorEbitda = (company) => {
  const is = company.incomeStatement;
  return is.netIncome[0] + is.interestExpense[0] + is.depreciation[0] + is.amortization[0];
};

function factsOf(company) {
  const { keyMetrics: km, balanceSheet: bs, incomeStatement: is, cashFlow } = company;
  const netDebt = bs.currentDebt + bs.ltDebt - bs.cash;
  return [
    ["Revenue", `${formatCurrency(company.revenue)} (${formatPercent(km.revenueGrowth, { signed: true })})`],
    ["EBITDA, 2024 to 2025", `${formatCurrency(priorEbitda(company))} to ${formatCurrency(km.ebitda)}`],
    ["Adjusted EBITDA", `${formatDataPoint(km.adjustedEbitda, "keyMetrics.adjustedEbitda")} (${formatPercent(km.adjustedEbitdaMargin)})`],
    ["Other income in EBITDA", formatCurrency(is.otherIncome.at(-1))],
    ["One-time add-backs", formatDataPoint(is.addBacks.oneTimeExpenses, "incomeStatement.addBacks.oneTimeExpenses")],
    ["Capex", formatCurrency(-cashFlow.capex)],
    ["Gross margin", formatPercent(km.grossMargin)],
    ["Recurring revenue", pct0(km.recurringRevenuePct)],
    ["Top customer", pct0(km.customerConcentration)],
    [netDebt < 0 ? "Net cash" : "Net debt", formatCurrency(Math.abs(netDebt))],
  ];
}

/** What a screener sees before deciding: the teaser line, ten numbers, and the price. */
export default function ScreenFacts({ company }) {
  const { priceMultiple } = QUICK_SCREENS[company.id];
  return (
    <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-4 md:p-5">
      <h3 className="text-xl font-bold font-headline text-on-surface">{company.name}</h3>
      <p className="text-sm text-on-surface-variant mt-1">{company.description.split(". ")[0]}.</p>
      <dl className="mt-3 grid sm:grid-cols-2 gap-x-8 text-sm">
        {factsOf(company).map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-1.5 border-b border-outline-variant/40">
            <dt className="text-on-surface-variant">{label}</dt>
            <dd className="font-semibold text-on-surface tabular-nums whitespace-nowrap">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-on-surface">
        <span className="font-semibold">Price: {formatCurrency(screenPrice(company))}</span>, a typical{" "}
        {formatMultiple(priceMultiple, { decimals: priceMultiple % 1 ? 1 : 0 })} adjusted EBITDA for this sector.
      </p>
    </section>
  );
}
