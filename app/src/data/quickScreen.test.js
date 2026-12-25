import { describe, it, expect } from "vitest";
import { COMPANIES } from "./companies";
import { QUICK_SCREENS, VERDICT_LABELS, scoreScreen, screenPrice } from "./quickScreen";
import { formatCurrency, formatMultiple, formatPercent } from "../utils/format";

const last = (series) => series.at(-1);
const drop = (series) => series[0] - series[1];
const pct0 = (v) => formatPercent(v, { decimals: 0 });

// The deciding numbers of each verdict, recomputed from companies.js.
const RECOMPUTED = {
  "summit-hvac": ({ price, adj, capex, km }) => [
    formatPercent(((adj - capex) / price) * 100), pct0(km.customerConcentration), pct0(km.recurringRevenuePct),
  ],
  "coastal-foods": ({ price, adj, is, km }) => [
    formatCurrency(adj - last(is.otherIncome)), formatMultiple(price / (adj - last(is.otherIncome))), formatPercent(km.grossMargin),
  ],
  "precision-manufacturing": ({ price, adj, is, km }) => {
    const cuts = drop(is.sgaExpense) + drop(is.ownerComp);
    return [formatCurrency(cuts), formatMultiple(price / (adj - cuts)), pct0(km.customerConcentration)];
  },
  "bright-dental": ({ price, adj, is, km }) => [
    formatCurrency(adj - last(is.otherIncome)), formatMultiple(price / (adj - last(is.otherIncome))), formatPercent(km.revenueGrowth),
  ],
  "apex-logistics": ({ adj, capex, km }) => [
    formatPercent(km.revenueGrowth), pct0(km.customerConcentration), formatCurrency(adj - capex, 2),
  ],
  "truenorth-saas": ({ km }) => [
    (km.revenueGrowth + km.ebitdaMargin).toFixed(0), pct0(km.recurringRevenuePct), pct0(km.customerConcentration),
  ],
  "ironclad-construction": ({ price, adj, capex, km, company }) => [
    formatMultiple(price / (adj - capex)),
    `${Math.floor((68 / company.revenue) * 12)} months`, // $68M backlog is stated in greenFlags
    pct0(km.recurringRevenuePct),
  ],
  "vitality-vet": ({ price, adj, is, km }) => [
    pct0(km.recurringRevenuePct), formatMultiple(price / (adj - is.addBacks.oneTimeExpenses)), pct0(km.customerConcentration),
  ],
  "meridian-fulfillment": ({ price, adj, capex, km }) => [
    formatCurrency(adj - capex, 2), formatMultiple(price / (adj - capex)), pct0(km.recurringRevenuePct),
  ],
};

describe("quick screen verdicts", () => {
  it("covers every company exactly once", () => {
    expect(Object.keys(QUICK_SCREENS).sort()).toEqual(COMPANIES.map((c) => c.id).sort());
  });

  it.each(COMPANIES.map((c) => [c.id, c]))("%s: deciding numbers tie to companies.js", (id, company) => {
    const screen = QUICK_SCREENS[id];
    const context = {
      company,
      price: screen.priceMultiple * company.keyMetrics.adjustedEbitda,
      adj: company.keyMetrics.adjustedEbitda,
      capex: -company.cashFlow.capex,
      is: company.incomeStatement,
      km: company.keyMetrics,
    };
    expect(screen.numbers.map((n) => n.value)).toEqual(RECOMPUTED[id](context));
    expect(VERDICT_LABELS).toHaveProperty(screen.verdict);
    expect(screen.rationale.length).toBeGreaterThan(80);
    expect(screen.flips.length).toBeGreaterThan(40);
  });

  it("prices at the stated multiple of adjusted EBITDA", () => {
    const price = (id) => screenPrice(COMPANIES.find((c) => c.id === id));
    expect(price("summit-hvac")).toBe(33);
    expect(price("meridian-fulfillment")).toBe(32.6); // 7 x 4.65 is 32.549... in floats
  });

  it("uses every verdict at least once, so no single answer always wins", () => {
    const used = new Set(Object.values(QUICK_SCREENS).map((s) => s.verdict));
    expect(used).toEqual(new Set(["go", "depends", "no-go"]));
  });
});

describe("scoreScreen", () => {
  it.each([
    ["go", "go", 5],
    ["depends", "go", 3],
    ["go", "depends", 3],
    ["no-go", "go", 1],
  ])("%s against %s scores %i", (decision, verdict, score) => {
    expect(scoreScreen(decision, verdict)).toBe(score);
  });
});
