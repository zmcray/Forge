import { describe, it, expect } from "vitest";
import { COMPANIES } from "../data/companies";
import { SCENARIOS } from "../data/scenarios";
import { COMPARISONS } from "../data/comparisons";
import { QUESTION_TYPES } from "../data/questionTypes";
import { OPERATIONS_PROFILES } from "../data/companyOperations";
import { mergeScenario } from "../utils/scenarios";
import { EXPECTED_UNITS, getExpected, gradeNumeric } from "../utils/expectedAnswer";

const byId = (id) => COMPANIES.find((c) => c.id === id);
const mergedById = (id) => {
  const scenario = SCENARIOS.find((s) => s.id === id);
  return { ...mergeScenario(byId(scenario.companyId), scenario), id };
};
const question = (n) => {
  const company = COMPANIES.find((c) => n.startsWith(`${c.id}-q`));
  return company.questions.find((q) => q.id === n);
};
const CASES = [...COMPANIES, ...SCENARIOS.map((s) => mergedById(s.id))];
const ALL_QUESTIONS = CASES.flatMap((c) =>
  c.questions.map((q, i) => ({ ...q, ref: q.id ?? `${c.id}[${i}]` }))
);
const isQuantitative = (q) => QUESTION_TYPES[q.type].inputMode === "quantitative";
const QUANTITATIVE = ALL_QUESTIONS.filter(isQuantitative);

const operatingEbitda = (c) => c.keyMetrics.ebitda - c.incomeStatement.otherIncome[1];
const operatingAdjEbitda = (c) => c.keyMetrics.adjustedEbitda - c.incomeStatement.otherIncome[1];
const freeCashFlow = ({ cashFlow: cf }) => cf.netIncome + cf.da + cf.changeWc + cf.capex;
const netDebt = ({ balanceSheet: b }) => b.currentDebt + b.ltDebt - b.cash;

// "$2M", "$2.0M" and "$2.00M" all state the same number; so do "7.0" and "7".
function statesNumber(text, value) {
  const abs = Math.abs(value);
  const forms = [String(abs), abs.toFixed(1), abs.toFixed(2)].filter((f) => Number(f) === abs);
  return forms.some((form) =>
    new RegExp(`(^|[^\\d.])${form.replace(".", "\\.")}(?!\\.?\\d)`).test(text)
  );
}

describe("numeric answer keys", () => {
  it.each(QUANTITATIVE.map((q) => [q.ref, q]))("%s has a valid key stated in its own answer", (_, q) => {
    const expected = getExpected(q);
    expect(expected).not.toBeNull();
    expect(EXPECTED_UNITS).toContain(expected.unit);
    expect(expected.label, "label names the number to enter").toBeTruthy();
    const stated = expected.range ?? [expected.value];
    for (const value of stated) {
      expect(statesNumber(q.answer, value), `${value} missing from the model answer`).toBe(true);
    }
    if (expected.range) {
      const [low, high] = expected.range;
      expect(low).toBeLessThan(high);
      expect(expected.value).toBeGreaterThanOrEqual(low);
      expect(expected.value).toBeLessThanOrEqual(high);
    }
    expect(gradeNumeric(expected.value, expected).band).toBe("exact");
  });

  it("every other question is qualitative, unkeyed, and has 5+ keywords", () => {
    for (const q of ALL_QUESTIONS.filter((x) => !isQuantitative(x))) {
      expect(getExpected(q), q.ref).toBeNull();
      if (q.id) expect(q.keywords?.length, q.ref).toBeGreaterThanOrEqual(5);
    }
  });

  it("every company keeps at least one numeric question", () => {
    for (const c of COMPANIES) {
      expect(c.questions.some(isQuantitative), c.id).toBe(true);
    }
  });

  it("keys recompute from the case data", () => {
    const summit = byId("summit-hvac");
    const coastal = byId("coastal-foods");
    const precision = byId("precision-manufacturing");
    const bright = byId("bright-dental");
    const apex = byId("apex-logistics");
    const truenorth = byId("truenorth-saas");
    const ironclad = byId("ironclad-construction");
    const vitality = byId("vitality-vet");
    const meridian = byId("meridian-fulfillment");
    const adj = (c) => c.keyMetrics.adjustedEbitda;
    const addBacks = (c) => c.incomeStatement.addBacks;
    const ebitda2024 = ({ incomeStatement: i }) =>
      i.netIncome[0] + i.interestExpense[0] + i.depreciation[0] + i.amortization[0];
    const growth = meridian.incomeStatement.revenue[1] - meridian.incomeStatement.revenue[0];

    const computed = {
      "summit-hvac-q1": (adj(summit) / summit.revenue) * 100,
      "summit-hvac-q2":
        summit.keyMetrics.ebitda + (summit.incomeStatement.ownerComp[1] + addBacks(summit).ownerPerks - 0.25) +
        addBacks(summit).oneTimeExpenses + addBacks(summit).aboveMarketRent,
      "summit-hvac-q3": adj(summit) * 6 - netDebt(summit),
      "coastal-foods-q2": (coastal.balanceSheet.ar / coastal.revenue) * 365,
      "coastal-foods-q3": (adj(coastal) + coastal.revenue * 0.02) * 5,
      "precision-manufacturing-q2": adj(precision) - precision.incomeStatement.depreciation[1],
      "bright-dental-q2": bright.keyMetrics.ebitda + addBacks(bright).ownerPerks,
      "apex-logistics-q3":
        freeCashFlow(apex) + apex.cashFlow.debtPayments + apex.cashFlow.distributions,
      "truenorth-saas-q1":
        (1 - (truenorth.incomeStatement.cogs[1] * 1.14) / (truenorth.revenue * 1.28)) * 100,
      "truenorth-saas-q2": truenorth.keyMetrics.ebitda + truenorth.cashFlow.capex,
      "ironclad-construction-q1": ((ironclad.keyMetrics.ebitda - 1) / ironclad.revenue) * 100,
      "ironclad-construction-q2": ironclad.keyMetrics.ebitda + 0.3 + 0.2 + 0.15,
      "vitality-vet-q1": vitality.revenue / 7,
      "vitality-vet-q2":
        vitality.keyMetrics.ebitda + addBacks(vitality).ownerPerks +
        (vitality.incomeStatement.ownerComp[1] - 0.375),
      "meridian-fulfillment-q1": meridian.incomeStatement.cogs[1] / 2.5,
      "meridian-fulfillment-q2": ((meridian.keyMetrics.ebitda - ebitda2024(meridian)) / growth) * 100,
    };
    const keyed = QUANTITATIVE.filter((q) => q.id).map((q) => q.id).sort();
    expect(keyed).toEqual(Object.keys(computed).sort());
    for (const [id, value] of Object.entries(computed)) {
      expect(Math.abs(question(id).expected.value - value), `${id} computes to ${value}`).toBeLessThan(0.05);
    }
  });

  it("scenario valuation ranges recompute from the scenario EBITDA", () => {
    const multiples = {
      "coastal-top-customer-leaves": [3, 4],
      "precision-owner-exits": [4, 4.5],
      "bright-founder-leaves": [5, 6],
      "apex-ic-reclassification": [2.5, 3.5],
    };
    const valued = SCENARIOS.filter((s) => s.questions.some((q) => q.type === "valuation"));
    expect(valued.map((s) => s.id).sort()).toEqual(Object.keys(multiples).sort());
    for (const [id, bounds] of Object.entries(multiples)) {
      const merged = mergedById(id);
      const { range } = merged.questions.find((q) => q.type === "valuation").expected;
      bounds.forEach((multiple, i) => {
        const ev = merged.keyMetrics.adjustedEbitda * multiple;
        expect(Math.abs(range[i] - ev), `${id} bound ${i}: ${ev}`).toBeLessThan(0.06);
      });
    }
  });

  it("does not grade the common wrong turns as right", () => {
    const wrong = [
      ["summit-hvac-q2", 6.75], // forgot the one-time and rent add-backs
      ["summit-hvac-q3", 33], // enterprise value, net debt not deducted
      ["coastal-foods-q3", 19.5], // no margin improvement
      ["bright-dental-q2", 2.5], // accepted the add-back
      ["apex-logistics-q3", 0.9], // stopped at free cash flow
      ["truenorth-saas-q1", 78.2], // no operating leverage
      ["truenorth-saas-q2", 1.0], // expensed half the cumulative asset
      ["ironclad-construction-q1", 8.7], // ignored the overrun
      ["ironclad-construction-q2", 5.9], // normalised owner comp too
      ["vitality-vet-q2", 2.15], // accepted the presented figure
    ];
    for (const [id, answer] of wrong) {
      expect(["off", "way_off"], `${id} answered ${answer}`).toContain(
        gradeNumeric(answer, question(id).expected).band
      );
    }
  });
});

describe("every company and scenario ties", () => {
  it.each(CASES.map((c) => [c.id, c]))("%s", (_, c) => {
    const { incomeStatement: i, balanceSheet: b, cashFlow: cf, keyMetrics: k } = c;
    const ties = (label, computed, stated, tolerance = 0.051) =>
      expect(Math.abs(computed - stated), `${label}: computed ${computed}, stated ${stated}`).toBeLessThan(tolerance);

    for (const y of [0, 1]) {
      ties(`gross profit ${y}`, i.revenue[y] - i.cogs[y], i.grossProfit[y]);
      ties(
        `net income ${y}`,
        i.grossProfit[y] - i.sgaExpense[y] - i.ownerComp[y] - i.depreciation[y] -
          i.amortization[y] - i.interestExpense[y] + i.otherIncome[y],
        i.netIncome[y]
      );
    }
    ties("revenue", i.revenue[1], c.revenue);
    ties("ebitda", i.netIncome[1] + i.interestExpense[1] + i.depreciation[1] + i.amortization[1], k.ebitda);
    const addBacks = Object.values(i.addBacks).reduce((sum, v) => sum + v, 0);
    ties("adjusted ebitda", k.ebitda + addBacks, k.adjustedEbitda);
    ties("ebitda margin", (k.ebitda / c.revenue) * 100, k.ebitdaMargin);
    ties("adjusted margin", (k.adjustedEbitda / c.revenue) * 100, k.adjustedEbitdaMargin);
    ties("gross margin", (i.grossProfit[1] / c.revenue) * 100, k.grossMargin);
    ties("growth", (i.revenue[1] / i.revenue[0] - 1) * 100, k.revenueGrowth);
    ties("revenue per employee", c.revenue / k.employeeCount, k.avgRevenuePerEmployee, 0.0011);
    ties("cash flow net income", i.netIncome[1], cf.netIncome);
    ties("cash flow D&A", i.depreciation[1] + i.amortization[1], cf.da);
    ties(
      "balance sheet",
      b.cash + b.ar + b.inventory + b.otherCurrentAssets + b.ppe + b.goodwill + b.otherLtAssets,
      b.ap + b.currentDebt + b.accruedExpenses + b.ltDebt + b.otherLtLiabilities + b.equity
    );
  });
});

describe("flags and prose agree with the data", () => {
  it("scenarios that change the P&L replace the base company's flags", () => {
    for (const s of SCENARIOS.filter((x) => x.patches.incomeStatement)) {
      const base = byId(s.companyId);
      expect(s.patches.redFlags, `${s.id} redFlags`).toBeDefined();
      expect(s.patches.greenFlags, `${s.id} greenFlags`).toBeDefined();
      const flags = [...s.patches.redFlags, ...s.patches.greenFlags].join(" ");
      if (s.patches.keyMetrics.revenueGrowth !== undefined) {
        expect(flags).not.toContain(`growth at ${base.keyMetrics.revenueGrowth}%`);
        expect(flags).not.toContain(`${Math.round(base.keyMetrics.revenueGrowth)}% revenue growth`);
      }
    }
  });

  it("flags material other income in EBITDA and states the operating figure", () => {
    for (const c of CASES) {
      const share = c.incomeStatement.otherIncome[1] / c.keyMetrics.ebitda;
      if (share < 0.07) continue;
      const flag = c.redFlags.find((f) => /other income/i.test(f));
      expect(flag, `${c.id}: other income is ${(share * 100).toFixed(0)}% of EBITDA`).toBeDefined();
      // Coastal's flag asks the question; coastal-foods-q5 is where it is answered.
      if (c.id === "coastal-foods") continue;
      expect(statesNumber(flag, Number(operatingAdjEbitda(c).toFixed(2))), c.id).toBe(true);
    }
  });

  it("never calls TrueNorth cash-burning or negative working capital", () => {
    const truenorth = byId("truenorth-saas");
    expect(freeCashFlow(truenorth)).toBeCloseTo(1.5, 5);
    expect(JSON.stringify(truenorth)).not.toMatch(/negative FCF|negative free cash flow/i);
    const wc = COMPARISONS.find((c) => c.id === "working-capital-intensity");
    expect(truenorth.cashFlow.changeWc).toBeLessThan(0);
    expect(wc.keyInsight).not.toMatch(/creating negative working capital|actually generates cash/i);
  });

  it("BrightSmile's offer math ties for a primary investment", () => {
    const bright = byId("bright-dental");
    const nd = netDebt(bright);
    expect(10 / 0.6 + nd - 10).toBeCloseTo(11.07, 2);
    expect(10 / (20 - nd + 10)).toBeCloseTo(0.39, 2);
    const { answer } = question("bright-dental-q4");
    for (const figure of ["$11.1M", "4.4x", "39%", "$23.4M"]) expect(answer).toContain(figure);
    expect(answer).not.toContain("$24-38M");
  });

  it("Coastal's net income bridge covers every line that moved", () => {
    const { incomeStatement: i } = byId("coastal-foods");
    const move = (key) => i[key][1] - i[key][0];
    const bridge =
      move("grossProfit") - move("sgaExpense") - move("ownerComp") - move("depreciation") -
      move("interestExpense") + move("otherIncome");
    expect(bridge).toBeCloseTo(move("netIncome"), 5);
    const { answer } = question("coastal-foods-q1");
    expect(answer).toMatch(/D&A/);
    expect(answer).toMatch(/other income/i);
    expect(operatingEbitda(byId("coastal-foods"))).toBeCloseTo(2.0, 5);
  });

  it("Precision's SG&A drop is raised as a quality-of-earnings flag", () => {
    expect(byId("precision-manufacturing").redFlags.some((f) => /SG&A fell 28%/.test(f))).toBe(true);
  });

  it("Summit procurement savings range matches 1-2% of managed spend", () => {
    const { operations, aiOpportunities } = OPERATIONS_PROFILES["summit-hvac"];
    const spend = operations.find((p) => p.id === "procurement").costAllocation.amount;
    const { low, high } = aiOpportunities.procurement.ebitdaImpactRange;
    expect(low).toBeCloseTo(spend * 0.01, 2);
    expect(high).toBeCloseTo(spend * 0.02, 2);
  });
});
