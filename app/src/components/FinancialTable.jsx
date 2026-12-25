import { formatCurrency, formatCurrencyK, formatPercent, formatValue } from "../utils/format";

const ADDBACK_LABELS = {
  ownerPerks: "Owner Perks",
  oneTimeExpenses: "One-Time Expenses",
  aboveMarketRent: "Above-Market Rent",
};

function formatAddBackLabel(key) {
  if (ADDBACK_LABELS[key]) return ADDBACK_LABELS[key];
  // Title-case fallback for any future keys: "fooBarBaz" -> "Foo Bar Baz"
  const spaced = key.replace(/([A-Z])/g, " $1").trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

// Colour says whether the move helped margin, not which way the number went.
// Costs are judged against revenue growth: a cost that rose slower than sales
// helped, and one that rose while sales fell never did. Other income stays
// neutral because it is not operating performance.
const CHANGE_CLASSES = { good: "text-success", bad: "text-error", neutral: "text-on-surface-variant" };

function percentChange([before, after]) {
  return before ? ((after - before) / Math.abs(before)) * 100 : null;
}

function changeTone(row, change, revenueChange) {
  if (row.neutral || change === null) return "neutral";
  const benefit = row.negative ? (revenueChange ?? 0) - change : change;
  if (Math.abs(benefit) < 0.05) return "neutral";
  return benefit > 0 ? "good" : "bad";
}

function formatChange(change, [before, after]) {
  if (change === null) return before === after ? "\u2014" : "new";
  return change === 0 ? "\u2014" : formatPercent(change, { signed: true });
}

/** Sizes to its own container, so it reads the same in a panel, a sheet or a lesson. */
export default function FinancialTable(props) {
  return (
    <div className="@container">
      <StatementView {...props} />
    </div>
  );
}

function StatementView({ company, view }) {
  const income = company.incomeStatement;
  const bs = company.balanceSheet;
  const cf = company.cashFlow;

  if (view === "income") {
    const rows = [
      { label: "Revenue", values: income.revenue, bold: true },
      { label: "Cost of Goods Sold", values: income.cogs, indent: true, negative: true },
      { label: "Gross Profit", values: income.grossProfit, bold: true, line: true },
      { label: "SG&A Expense", values: income.sgaExpense, indent: true, negative: true },
      { label: "Owner Compensation", values: income.ownerComp, indent: true, negative: true },
      { label: "Depreciation", values: income.depreciation, indent: true, negative: true },
      { label: "Amortization", values: income.amortization, indent: true, negative: true },
      { label: "Interest Expense", values: income.interestExpense, indent: true, negative: true },
      { label: "Other Income", values: income.otherIncome, indent: true, neutral: true },
      { label: "Net Income", values: income.netIncome, bold: true, line: true, highlight: true },
    ];
    const revenueChange = percentChange(income.revenue);
    return (
      <div>
        <table className="w-full text-xs @md:text-sm">
          <thead>
            <tr className="border-b-2 border-on-surface-variant/40">
              <th className="text-left py-2 pr-2 font-semibold text-on-surface-variant">($M)</th>
              {income.years.map(y => <th key={y} className="text-right py-2 pl-2 @md:px-3 font-semibold text-on-surface-variant">{y}</th>)}
              <th className="text-right py-2 pl-2 @md:px-3 font-semibold text-on-surface-variant">{"\u0394"}%</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const change = percentChange(r.values);
              return (
                <tr key={i} className={`${r.line ? "border-t border-outline-variant" : ""} ${r.highlight ? "bg-surface-container" : ""}`}>
                  <td className={`py-1.5 pr-2 ${r.indent ? "pl-3 @md:pl-4" : ""} ${r.bold ? "font-semibold" : "text-on-surface-variant"}`}>{r.label}</td>
                  {r.values.map((v, j) => (
                    <td key={j} className={`text-right py-1.5 pl-2 @md:px-3 font-mono ${r.bold ? "font-semibold" : ""} ${r.negative ? "text-on-surface-variant" : ""}`}>
                      {r.negative ? `(${formatCurrency(v)})` : formatCurrency(v)}
                    </td>
                  ))}
                  <td className={`text-right py-1.5 pl-2 @md:px-3 font-mono ${CHANGE_CLASSES[changeTone(r, change, revenueChange)]}`}>
                    {formatChange(change, r.values)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-on-surface-variant">
          Change is green when it helped margin and red when it hurt. Costs are compared with revenue growth.
        </p>
        <div className="mt-3 pt-3 border-t border-outline-variant">
          <p className="text-xs font-semibold text-on-surface mb-1">Reported Add-Backs</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant">
            {Object.entries(income.addBacks).map(([k, v]) => (
              <span key={k}>{formatAddBackLabel(k)}: {formatValue(v, "$M")}</span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (view === "balance") {
    const totalCurrentAssets = bs.cash + bs.ar + bs.inventory + bs.otherCurrentAssets;
    const totalAssets = totalCurrentAssets + bs.ppe + bs.goodwill + bs.otherLtAssets;
    const totalCurrentLiab = bs.ap + bs.currentDebt + bs.accruedExpenses;
    const totalLiab = totalCurrentLiab + bs.ltDebt + bs.otherLtLiabilities;
    return (
      <div className="grid gap-6 text-sm @lg:grid-cols-2">
        <div>
          <h4 className="font-semibold text-on-surface-variant border-b-2 border-on-surface-variant/40 pb-1 mb-2">Assets</h4>
          <p className="text-xs text-on-surface-variant mb-1">Current Assets</p>
          {[["Cash", bs.cash], ["Accounts Receivable", bs.ar], ["Inventory", bs.inventory], ["Other Current", bs.otherCurrentAssets]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-0.5 pl-2"><span className="text-on-surface-variant">{l}</span><span className="font-mono">{formatCurrency(v)}</span></div>
          ))}
          <div className="flex justify-between py-1 font-semibold border-t border-outline-variant mt-1"><span>Total Current Assets</span><span className="font-mono">{formatCurrency(totalCurrentAssets)}</span></div>
          <p className="text-xs text-on-surface-variant mb-1 mt-3">Long-Term Assets</p>
          {[["PP&E (net)", bs.ppe], ["Goodwill", bs.goodwill], ["Other LT Assets", bs.otherLtAssets]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-0.5 pl-2"><span className="text-on-surface-variant">{l}</span><span className="font-mono">{formatCurrency(v)}</span></div>
          ))}
          <div className="flex justify-between py-1 font-bold border-t-2 border-on-surface-variant/40 mt-2 bg-surface-container px-1"><span>Total Assets</span><span className="font-mono">{formatCurrency(totalAssets)}</span></div>
        </div>
        <div>
          <h4 className="font-semibold text-on-surface-variant border-b-2 border-on-surface-variant/40 pb-1 mb-2">Liabilities & Equity</h4>
          <p className="text-xs text-on-surface-variant mb-1">Current Liabilities</p>
          {[["Accounts Payable", bs.ap], ["Current Debt", bs.currentDebt], ["Accrued Expenses", bs.accruedExpenses]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-0.5 pl-2"><span className="text-on-surface-variant">{l}</span><span className="font-mono">{formatCurrency(v)}</span></div>
          ))}
          <div className="flex justify-between py-1 font-semibold border-t border-outline-variant mt-1"><span>Total Current Liabilities</span><span className="font-mono">{formatCurrency(totalCurrentLiab)}</span></div>
          <p className="text-xs text-on-surface-variant mb-1 mt-3">Long-Term</p>
          {[["Long-Term Debt", bs.ltDebt], ["Other LT Liabilities", bs.otherLtLiabilities]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-0.5 pl-2"><span className="text-on-surface-variant">{l}</span><span className="font-mono">{formatCurrency(v)}</span></div>
          ))}
          <div className="flex justify-between py-1 font-semibold border-t border-outline-variant mt-1"><span>Total Liabilities</span><span className="font-mono">{formatCurrency(totalLiab)}</span></div>
          <div className="flex justify-between py-1 pl-2 mt-2"><span className="text-on-surface-variant">Shareholders' Equity</span><span className="font-mono">{formatCurrency(bs.equity)}</span></div>
          <div className="flex justify-between py-1 font-bold border-t-2 border-on-surface-variant/40 mt-1 bg-surface-container px-1"><span>Total L + E</span><span className="font-mono">{formatCurrency(totalLiab + bs.equity)}</span></div>
        </div>
      </div>
    );
  }

  if (view === "cashflow") {
    return (
      <div className="text-sm">
        <table className="w-full">
          <tbody>
            <tr className="border-b border-outline-variant"><td className="py-1.5 font-semibold">Net Income</td><td className="text-right font-mono">{formatCurrency(cf.netIncome)}</td></tr>
            <tr><td className="py-1.5 pl-4 text-on-surface-variant">+ Depreciation & Amortization</td><td className="text-right font-mono">{formatCurrency(cf.da)}</td></tr>
            <tr><td className="py-1.5 pl-4 text-on-surface-variant">+/- Change in Working Capital</td><td className={`text-right font-mono ${cf.changeWc < 0 ? "text-error" : "text-success"}`}>{formatCurrency(cf.changeWc)}</td></tr>
            <tr className="border-t border-outline-variant bg-secondary-container/40"><td className="py-1.5 font-semibold">Cash from Operations</td><td className="text-right font-mono font-semibold">{formatCurrency(cf.netIncome + cf.da + cf.changeWc)}</td></tr>
            <tr className="border-t border-outline-variant"><td className="py-1.5 pl-4 text-on-surface-variant">Capital Expenditures</td><td className="text-right font-mono text-error">{formatCurrency(cf.capex)}</td></tr>
            <tr className="border-t border-outline-variant bg-tertiary-container/40"><td className="py-1.5 font-semibold">Free Cash Flow</td><td className="text-right font-mono font-semibold">{formatCurrency(cf.netIncome + cf.da + cf.changeWc + cf.capex)}</td></tr>
            <tr className="border-t border-outline-variant"><td className="py-1.5 pl-4 text-on-surface-variant">Debt Payments</td><td className="text-right font-mono text-error">{formatCurrency(cf.debtPayments)}</td></tr>
            <tr><td className="py-1.5 pl-4 text-on-surface-variant">Distributions</td><td className="text-right font-mono text-error">{formatCurrency(cf.distributions)}</td></tr>
            <tr className="border-t-2 border-on-surface-variant/40 bg-surface-container"><td className="py-1.5 font-bold">Net Cash Flow</td><td className="text-right font-mono font-bold">{formatCurrency(cf.netIncome + cf.da + cf.changeWc + cf.capex + cf.debtPayments + cf.distributions)}</td></tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (view === "metrics") {
    const km = company.keyMetrics;
    const totalDebt = company.balanceSheet.currentDebt + company.balanceSheet.ltDebt;
    const netDebt = totalDebt - company.balanceSheet.cash;
    const sections = [
      { title: "Profitability", items: [
        ["EBITDA", formatCurrency(km.ebitda)],
        ["Adjusted EBITDA", formatValue(km.adjustedEbitda, "$M")],
        ["Gross Margin", formatPercent(km.grossMargin)],
        ["EBITDA Margin", formatPercent(km.ebitdaMargin)],
        ["Adj. EBITDA Margin", formatPercent(km.adjustedEbitdaMargin)],
      ]},
      { title: "Growth & Scale", items: [
        ["Revenue Growth", formatPercent(km.revenueGrowth, { signed: true })],
        ["Revenue", formatCurrency(company.revenue)],
        ["Employees", km.employeeCount.toString()],
        ["Rev / Employee", formatCurrencyK(km.avgRevenuePerEmployee)],
      ]},
      { title: "Quality Indicators", items: [
        ["Recurring Revenue", `${km.recurringRevenuePct}%`],
        ["Customer Concentration", `${km.customerConcentration}%`],
        ["Total Debt", formatCurrency(totalDebt)],
        ["Net Debt", formatCurrency(netDebt)],
      ]},
    ];
    return (
      <div className="grid gap-x-6 gap-y-5 @md:grid-cols-2 @3xl:grid-cols-3">
        {sections.map(s => (
          <div key={s.title}>
            <h4 className="text-xs font-semibold text-on-surface mb-2">{s.title}</h4>
            {s.items.map(([l, v]) => (
              <div key={l} className="flex justify-between gap-3 py-1.5 text-sm border-b border-outline-variant">
                <span className="text-on-surface-variant">{l}</span>
                <span className="font-mono font-semibold">{v}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }
  return null;
}
