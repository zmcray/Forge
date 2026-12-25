import { describe, expect, it, vi } from "vitest";
import { COMPANIES } from "./companies";
import { askingPrice, lboPrice, memoCase, memoNumbers, pricePosition, rangeText } from "./memoCases";
import { QUICK_SCREENS, screenPrice } from "./quickScreen";
import { buildCaseModel, buildModel, statedMaxMultiple } from "../utils/lboMath";
import { MEMO_SECTIONS } from "../utils/memoFormat";
import { getExpected } from "../utils/expectedAnswer";

const byId = (id) => COMPANIES.find((c) => c.id === id);
const numbers = (id) => memoNumbers(byId(id));
const allText = (id) => JSON.stringify(memoCase(id));
const each = COMPANIES.map((c) => [c.id, c]);

// The Quick Screen judges the same deal at the same price.
const CALL_FOR = { go: "proceed", depends: "lower", "no-go": "pass" };

describe("memo references", () => {
  it.each(each)("%s: covers every section and agrees with the Quick Screen", (id, company) => {
    const ref = memoCase(id);
    expect(ref.recommendation).toBe(CALL_FOR[QUICK_SCREENS[id].verdict]);
    expect(Object.keys(ref.covers).sort()).toEqual(MEMO_SECTIONS.map((s) => s.key).sort());
    expect(Object.values(ref.covers).every((points) => points.length > 0)).toBe(true);
    expect(allText(id)).not.toMatch(/undefined|NaN|null|\$--|--x|\u2014/);
    expect(askingPrice(company).ev).toBe(screenPrice(company));
  });

  it.each(each)("%s: the range fits the call", (id, company) => {
    const ref = memoCase(id);
    const ask = askingPrice(company).ev;
    expect(ref.range[0]).toBeLessThan(ref.range[1]);
    if (ref.recommendation === "proceed") expect(pricePosition(ref, ask)).toBe("inside");
    else expect(ref.range[1]).toBeLessThan(ask);
  });

  it("states the ranges the case answers and Quick Screen flips use", () => {
    const range = (id) => memoCase(id).range;
    expect(range("summit-hvac")).toEqual([30.3, 35.8]); // "pass above about 6.5x ($35.8M)"
    expect(range("apex-logistics")).toEqual([11.6, 13.5]); // "$11.6-13.5M" in the thesis answer
    expect(range("ironclad-construction")).toEqual([21, 26.3]); // "above about 5x ($26.3M)"
    expect(range("vitality-vet")).toEqual([12.9, 17.2]); // "$12.9-17.2M EV"
    expect(range("truenorth-saas")).toEqual([24, 36]); // "$24-36M"
    expect(range("meridian-fulfillment")).toEqual([27.9, 30.2]); // "at 6x ($27.9M)", and "6.5-7.5x = $30.2-34.9M"
    expect(pricePosition(memoCase("coastal-foods"), 15)).toBe("inside"); // "go at about $15.0M"
    expect(pricePosition(memoCase("bright-dental"), 14.7)).toBe("inside");
    expect(rangeText(memoCase("coastal-foods"))).toBe(
      "$13.5M to $16.5M (4.5x to 5.5x $3.0M, adjusted EBITDA without other income)",
    );
  });

  it.each(each)("%s: says what a buyer at the hurdle could pay, by the paper LBO", (id, company) => {
    const { irr, multiple, price } = lboPrice(company);
    const model = buildCaseModel(company);
    const { a } = model;
    const irrAt = (entryMultiple) => buildModel({ ...a, entryMultiple }).exit.irr;
    // The LBO debrief states the same multiple, and the price is that multiple times EBITDA.
    expect(multiple).toBe(statedMaxMultiple(model));
    expect(Math.abs(price - multiple * a.ebitda)).toBeLessThan(0.051); // shown to $0.1M
    expect(irrAt(price / a.ebitda)).toBeGreaterThanOrEqual(a.hurdle);
    expect(irrAt(multiple + 0.1)).toBeLessThan(a.hurdle);
    const line = memoCase(id).covers.price.at(-1);
    expect(line).toContain(`up to $${price.toFixed(1)}M, or ${multiple.toFixed(1)}x`);
    expect(line).toContain(irr < 0 ? "a loss" : `${irr.toFixed(1)}%`);
  });

  it("does not claim more than the LBO supports", () => {
    const irrAt = (id, multiple) => lboPrice(byId(id)).irrAt(multiple);
    expect(irrAt("ironclad-construction", 5)).toBeCloseTo(17.4, 1);
    expect(allText("ironclad-construction")).toContain("returns 17.4%");
    // 20% is the least the notes call usual; the range goes past it, so the memo says what that takes.
    expect(irrAt("ironclad-construction", 4.6)).toBeGreaterThanOrEqual(20);
    expect(irrAt("ironclad-construction", 4.7)).toBeLessThan(20);
    expect(allText("ironclad-construction")).toMatch(/Above 4\.6x .*20%.*growth well above 6%/);
    const { a } = buildCaseModel(byId("ironclad-construction"));
    expect(buildModel({ ...a, entryMultiple: 5, growth: 10 }).exit.irr).toBeGreaterThan(20);
    expect(irrAt("truenorth-saas", 12)).toBeCloseTo(16.6, 1);
    expect(allText("truenorth-saas")).toContain("returns 16.6%");
  });

  it("explains why BrightSmile and Vitality differ on the same add-back", () => {
    expect(17.5 / 1.6).toBeCloseTo(10.9, 1);
    expect(15.05 / 1.85).toBeCloseTo(8.1, 1);
    expect(memoCase("bright-dental").covers.price.join(" ")).toContain("10.9x");
    expect(memoCase("vitality-vet").covers.price.join(" ")).toMatch(/8\.1x.*BrightSmile.*10\.9x/);
  });

  it("computes the deciding numbers from the statements", () => {
    expect(numbers("coastal-foods").operating).toBeCloseTo(3.0);
    expect(numbers("coastal-foods").dso).toBeCloseTo(getExpected(byId("coastal-foods").questions[1]).value, 1);
    expect(numbers("precision-manufacturing").costCuts).toBeCloseTo(1.0);
    expect(numbers("precision-manufacturing").afterCuts).toBeCloseTo(3.15);
    expect(numbers("apex-logistics").debtService).toBeCloseTo(2.6);
    expect(numbers("apex-logistics").topCustomerProfit).toBeCloseTo(3.64);
    expect(numbers("apex-logistics").netDebt).toBeCloseTo(7.4);
    expect(numbers("apex-logistics").freeCash).toBeCloseTo(0.9);
    expect(numbers("meridian-fulfillment").incrementalMargin).toBe(9.4);
    expect(numbers("meridian-fulfillment").transactional).toBeCloseTo(17.7);
  });

  // Facts with no field in the data: the note and the case text must both hold them.
  it.each([
    ["truenorth-saas", ["115%", "$3.2M", "85%"]],
    ["ironclad-construction", ["$68M", "63", "2%"]],
    ["vitality-vet", ["14% of revenue", "4-6x", "10-12x"]],
    ["bright-dental", ["6-8x"]],
    ["meridian-fulfillment", ["6-8x", "60%"]],
    ["precision-manufacturing", ["AS9100", "ISO 13485"]],
  ])("%s: typed facts match the case", (id, facts) => {
    for (const fact of facts) {
      expect(allText(id)).toContain(fact);
      expect(JSON.stringify(byId(id))).toContain(fact);
    }
  });

  it("does not remember unknown ids", () => {
    const set = vi.spyOn(Map.prototype, "set");
    memoCase("made-up-id");
    const keys = set.mock.calls.map(([key]) => key);
    set.mockRestore();
    expect(keys).not.toContain("made-up-id");
  });

  it("knows nothing about other ids", () => {
    expect(memoCase("nope")).toBeNull();
    expect(memoCase("toString")).toBeNull();
  });
});
