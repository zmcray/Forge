import { describe, it, expect } from "vitest";
import { COMPANIES } from "../data/companies";
import { LBO_CASES } from "../data/lboCases";
import { QUICK_SCREENS } from "../data/quickScreen";
import {
  DRIVERS, buildCaseModel, buildModel, irrPercent, irrSensitivity, lboInputs,
  lboLesson, lowestCoverage, maxEntryMultiple, roundToTotal, statedMaxMultiple, sweep,
} from "./lboMath";

// Round numbers, worked by hand: $100M revenue, $20M EBITDA, no fees.
const SIMPLE = {
  revenue: 100, ebitda: 20, entryMultiple: 5, exitMultiple: 5, leverage: 3, interestRate: 10,
  growth: 0, marginStep: 0, da: 5, capex: 5, workingCapital: 10, minCash: 0, taxRate: 25,
  years: 5, transactionFee: 0, financingFee: 0, hurdle: 25,
};
const cases = COMPANIES.map((c) => [c.id, c]);

describe("buildModel", () => {
  it("matches a deal worked by hand", () => {
    const m = buildModel(SIMPLE);
    expect(m.entry).toMatchObject({ price: 100, debt: 60, totalUses: 100, equity: 40 });
    // Interest 6, taxes 25% x (20 - 5 - 6) = 2.25, FCF 20 - 6 - 2.25 - 5 = 6.75
    expect(m.years[0]).toMatchObject({ interest: 6, taxes: 2.25, freeCashFlow: 6.75, closingDebt: 53.25 });
    // Year 2: interest 5.325, taxes 2.41875, FCF 7.25625
    expect(m.years[1].freeCashFlow).toBeCloseTo(7.25625, 8);
    expect(m.exit.equity).toBeCloseTo(100 - m.years[4].closingDebt, 8);
  });

  it("builds cash once the debt is repaid and never shows negative debt", () => {
    const m = buildModel({ ...SIMPLE, leverage: 0.5, minCash: 1 });
    expect(m.years.every((y) => y.closingDebt >= 0)).toBe(true);
    expect(m.years[4].closingDebt).toBe(0);
    const total = m.years.reduce((sum, y) => sum + y.freeCashFlow, 0);
    expect(m.exit.cash).toBeCloseTo(1 + total - 10, 8);
    expect(m.exit.netDebt).toBeLessThan(0);
  });

  it("spends built cash before borrowing on a shortfall", () => {
    expect(sweep(0, 3, -2)).toEqual({ debt: 0, builtCash: 1 });
    expect(sweep(0, 3, -5)).toEqual({ debt: 2, builtCash: 0 });
  });

  it("charges no tax on a loss", () => {
    const m = buildModel({ ...SIMPLE, interestRate: 40 });
    expect(m.years[0].taxes).toBe(0);
  });

  it("reads wiped-out equity as a total loss", () => {
    expect(irrPercent(-0.2, 5)).toBe(-100);
    expect(irrPercent(0, 5)).toBe(-100);
  });
});

describe("the nine cases", () => {
  it("covers every company and nothing else", () => {
    expect(Object.keys(LBO_CASES).sort()).toEqual(COMPANIES.map((c) => c.id).sort());
  });

  it.each(cases)("%s holds together", (_, company) => {
    const m = buildCaseModel(company);
    const { entry, years, exit, split } = m;
    expect(m.a.ebitda).toBe(company.keyMetrics.adjustedEbitda);
    expect(m.a.entryMultiple).toBe(QUICK_SCREENS[company.id].priceMultiple);
    expect(entry.debt + entry.equity).toBeCloseTo(entry.price + entry.fees + entry.minCash, 10);
    expect(entry.equity).toBeGreaterThan(0);
    for (const y of years) {
      expect(y.closingDebt).toBeGreaterThanOrEqual(0);
      expect(y.taxes).toBeGreaterThanOrEqual(0);
      expect(y.freeCashFlow).toBeGreaterThan(0);
      expect(y.freeCashFlow).toBeCloseTo(y.ebitda - y.interest - y.taxes - y.capex - y.workingCapital, 10);
    }
    const swept = years.reduce((sum, y) => sum + y.freeCashFlow, 0);
    expect(exit.netDebt).toBeCloseTo(entry.debt - entry.minCash - swept, 8);
    expect(exit.irr / 100).toBeCloseTo(exit.moic ** (1 / 5) - 1, 10);
    expect(split.ebitdaGrowth + split.multipleExpansion + split.debtPaydown + split.fees).toBeCloseTo(split.gain, 8);
  });

  it.each(cases)("%s has a clear verdict and a clear biggest driver", (_, company) => {
    const { exit, split, a } = buildCaseModel(company);
    expect(Math.abs(exit.irr - a.hurdle)).toBeGreaterThan(1.5);
    const sizes = DRIVERS.map((d) => Math.abs(split[d])).sort((x, y) => y - x);
    expect(sizes[0]).toBeGreaterThan(sizes[1] * 1.25);
  });

  it("mixes deals that clear the hurdle, fall short, and lose money", () => {
    const models = COMPANIES.map(buildCaseModel);
    const irrOf = (id) => buildCaseModel(COMPANIES.find((c) => c.id === id)).exit.irr;
    expect(models.filter((m) => m.clearsHurdle)).toHaveLength(2);
    expect(irrOf("apex-logistics")).toBeLessThan(0);
    expect(new Set(models.map((m) => m.split.biggest)).size).toBeGreaterThan(1);
  });

  // The debrief prose makes these claims; a retuned assumption must not falsify them.
  it("backs the claims in each lesson", () => {
    const m = Object.fromEntries(COMPANIES.map((c) => [c.id, buildCaseModel(c)]));
    for (const id of ["summit-hvac", "vitality-vet"]) expect(m[id].clearsHurdle).toBe(true);
    for (const id of ["summit-hvac", "bright-dental", "truenorth-saas", "vitality-vet"]) {
      expect(m[id].split.biggest).toBe("ebitdaGrowth");
    }
    for (const id of ["coastal-foods", "precision-manufacturing", "ironclad-construction"]) {
      expect(m[id].split.biggest).toBe("debtPaydown");
    }
    // "between 20% and 25%"
    for (const id of ["truenorth-saas", "ironclad-construction"]) {
      expect(m[id].exit.irr).toBeGreaterThan(20);
      expect(m[id].exit.irr).toBeLessThan(25);
    }
    const truenorth = lboInputs(COMPANIES.find((c) => c.id === "truenorth-saas"));
    expect(buildModel({ ...truenorth, growth: 18 }).clearsHurdle).toBe(true);
    expect(statedMaxMultiple(m["truenorth-saas"])).toBe(9.3);
    expect(lboLesson(m["truenorth-saas"])).toContain("so would paying 9.3x or less");
    expect(buildModel({ ...truenorth, entryMultiple: 9.3 }).clearsHurdle).toBe(true);
    for (const model of Object.values(m)) expect(lboLesson(model)).toMatch(/^[A-Z].*\.$/);
    // The concept card's version of the deal: in and out at 8x, 15% growth, about 24%.
    expect(Math.abs(buildModel({ ...truenorth, entryMultiple: 8, exitMultiple: 8 }).exit.irr - 24)).toBeLessThan(1.5);
    // Same-store growth of 5-7% (lesson 4I) leaves BrightSmile short of the hurdle.
    expect(m["bright-dental"].a.growth).toBeGreaterThanOrEqual(5);
    expect(m["bright-dental"].a.growth).toBeLessThanOrEqual(7);
    const vitality = m["vitality-vet"].a;
    expect(buildModel({ ...vitality, exitMultiple: vitality.entryMultiple }).clearsHurdle).toBe(false);
    expect((m["vitality-vet"].years[4].revenue / vitality.revenue) * 7).toBeCloseTo(12, 0); // vets needed
    const precision = m["precision-manufacturing"];
    expect(precision.exit.ebitda / precision.a.ebitda - 1).toBeLessThan(0.75 * (precision.years[4].revenue / precision.a.revenue - 1));
    const apex = m["apex-logistics"];
    expect(apex.exit.debt / apex.entry.debt).toBeGreaterThan(0.75);
    expect(lowestCoverage(apex).ratio).toBeLessThan(1.25);
    const meridian = m["meridian-fulfillment"];
    expect(meridian.exit.debt / meridian.entry.debt).toBeGreaterThan(0.6);
    // "In most of these deals" seven-year amortization misses 1.25x in year 1.
    const short = Object.values(m).filter(({ entry, years: [y] }) =>
      (y.ebitda - y.capex - y.taxes) / (y.interest + entry.debt / 7) < 1.25);
    expect(short).toHaveLength(8);
    expect(short).toContain(m["summit-hvac"]);
  });
});

describe("debrief figures", () => {
  it.each(cases)("%s prints a split that adds up", (_, company) => {
    const { split } = buildCaseModel(company);
    const parts = roundToTotal([...DRIVERS.map((d) => split[d]), split.fees], split.gain);
    expect(parts.reduce((sum, n) => sum + n, 0)).toBeCloseTo(Number(split.gain.toFixed(1)), 8);
  });

  it.each(cases)("%s: paying the maximum multiple returns exactly the hurdle", (_, company) => {
    const m = buildCaseModel(company);
    const top = maxEntryMultiple(m);
    expect(buildModel({ ...m.a, entryMultiple: top }).exit.irr).toBeCloseTo(m.a.hurdle, 6);
  });

  it.each(cases)("%s: the stated maximum clears the hurdle, and a tenth more does not", (_, company) => {
    const m = buildCaseModel(company);
    const irrAt = (entryMultiple) => buildModel({ ...m.a, entryMultiple }).exit.irr;
    // Debt is set from EBITDA, so it stays the same.
    expect(irrAt(statedMaxMultiple(m))).toBeGreaterThanOrEqual(m.a.hurdle);
    expect(irrAt(statedMaxMultiple(m) + 0.1)).toBeLessThan(m.a.hurdle);
    if (m.clearsHurdle) expect(statedMaxMultiple(m)).toBeGreaterThanOrEqual(m.a.entryMultiple);
  });

  it("centres the sensitivity on the case and moves the right way", () => {
    const m = buildCaseModel(COMPANIES[0]);
    const { exits, rows } = irrSensitivity(m.a);
    expect(rows[2].irrs[2]).toBeCloseTo(m.exit.irr, 10);
    expect(exits[2]).toBe(m.a.exitMultiple);
    expect(rows[2].irrs[3]).toBeGreaterThan(rows[2].irrs[2]);
    expect(rows[3].irrs[2]).toBeLessThan(rows[2].irrs[2]);
  });
});
