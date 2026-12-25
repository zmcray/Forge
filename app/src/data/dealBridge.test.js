import { describe, expect, it } from "vitest";
import { COMPANIES } from "./companies";
import { TARGET_FLOOR, dealBridge, dealFigures, ebitdaWalk } from "./dealBridge";
import { memoCase, pricePosition } from "./memoCases";
import { buildCaseModel, buildModel } from "../utils/lboMath";

const each = COMPANIES.map((c) => [c.id, dealFigures(c), dealBridge(c.id)]);
const CALLS = { go: "proceed", depends: "lower", "no-go": "pass" };

// The written rule at the top of dealBridge.js.
describe("one company, one story", () => {
  it.each(each)("%s: LBO at the ask, memo and Quick Screen are compatible", (_, f, note) => {
    const { irr, hurdle, price } = f.lbo;
    expect(f.memo.recommendation).toBe(CALLS[f.screen]);
    if (f.screen === "go") {
      expect(irr).toBeGreaterThanOrEqual(TARGET_FLOOR);
      if (irr < hurdle) expect(note).toContain(`${irr.toFixed(1)}%, inside the 20% to 25%`);
    }
    if (f.screen === "depends") {
      expect(irr).toBeLessThan(hurdle);
      expect(price).toBeLessThan(f.ask);
      expect(f.memo.range[1]).toBeLessThan(f.ask);
    }
    if (f.screen === "no-go") expect(irr).toBeLessThan(0);
  });

  it.each(each)("%s: the hurdle price is inside the memo range, or the note explains it", (id, f, note) => {
    if (id !== "apex-logistics") {
      expect(pricePosition(f.memo, f.lbo.price)).toBe("inside");
      return;
    }
    // The memo's reopening price assumes revenue holds; the LBO assumes it keeps falling.
    const steady = Number(note.match(/supports about \$([\d.]+)M/)[1]);
    expect(steady).toBeCloseTo(12.3, 6);
    expect(pricePosition(f.memo, steady)).toBe("inside");
  });

  it.each(each)("%s: the note names each figure in two sentences", (_, f, note) => {
    for (const value of [f.seller, f.supported, f.memo.ebitda, f.lbo.price, f.ask, ...f.memo.range]) {
      expect(note).toMatch(new RegExp(`\\$${String(value).replace(".", "\\.")}(\\.0)?M`));
    }
    expect(note.match(/\.(\s|$)/g)).toHaveLength(2);
    expect(note).not.toMatch(/undefined|NaN|\$--|-\$|\u2014/);
  });

  it.each(each)("%s: the stated steps add up to the supported EBITDA", (_, f) => {
    const { from, steps, to } = ebitdaWalk(f.company.id);
    expect(from).toBe(f.seller);
    expect(to).toBe(f.supported);
    expect(steps.length).toBeGreaterThan(0);
    expect(steps.every(({ label, amount }) => label && amount !== 0)).toBe(true);
    expect(steps.reduce((sum, { amount }) => sum + amount, from)).toBeCloseTo(to, 6);
  });

  const noteOf = (id) => dealBridge(id);
  const companyOf = (id) => COMPANIES.find((c) => c.id === id);

  it("the TrueNorth, BrightSmile and Precision notes name the credits as well as the cuts", () => {
    expect(3 + 0.52 - 0.65).toBeCloseTo(2.87, 6);
    expect(noteOf("truenorth-saas")).toMatch(/credit \$0\.52M.*charge \$0\.65M/);
    expect(2.5 - 0.4 - 0.5 + 0.31).toBeCloseTo(1.91, 6);
    expect(noteOf("bright-dental")).toMatch(/\$0\.4M of other income.*\$0\.5M of deal costs.*\$0\.31M/);
    expect(4.15 - 0.47 + 0.3).toBeCloseTo(3.98, 6);
    expect(noteOf("precision-manufacturing")).toMatch(/\$0\.47M of cost coming back.*\$0\.3M/);
  });

  it("Vitality and BrightSmile are compared on the same test, and it matches the memos", () => {
    const irrOn = (id, ebitda) => {
      const { a, entry } = buildCaseModel(companyOf(id));
      return buildModel({ ...a, ebitda, entryMultiple: entry.price / ebitda, leverage: entry.debt / ebitda }).exit.irr;
    };
    const irr = (id, ebitda) => `${irrOn(id, ebitda).toFixed(1)}%`;
    const note = noteOf("vitality-vet");
    expect(note).toContain(`8.1x and cuts the return to ${irr("vitality-vet", 1.85)}`);
    expect(irr("bright-dental", 1.6)).toBe("6.4%");
    expect(note).toContain("10.9x and 6.4%");
    expect(note).not.toContain("9.2x");
    for (const id of ["vitality-vet", "bright-dental"]) {
      expect(memoCase(id).covers.price.join(" ")).toContain("10.9x");
    }
  });

  it("Meridian: the note and the memo place the case range before the capex discount", () => {
    for (const text of [noteOf("meridian-fulfillment"), memoCase("meridian-fulfillment").covers.price.join(" ")]) {
      expect(text).toMatch(/6\.5x to 7\.5x \(\$30\.2M to \$34\.9M\).*before.*capex/);
    }
    expect(JSON.stringify(companyOf("meridian-fulfillment"))).toContain("6.5-7.5x adjusted EBITDA ($4.65M) = $30.2-34.9M");
  });

  it("Ironclad: the top of the range is explained against the 20% floor", () => {
    expect(noteOf("ironclad-construction")).toContain("top of its range returns only 17.4%");
  });
});
