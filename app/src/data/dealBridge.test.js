import { describe, expect, it } from "vitest";
import { COMPANIES } from "./companies";
import { TARGET_FLOOR, dealBridge, dealFigures } from "./dealBridge";
import { pricePosition } from "./memoCases";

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
    expect(steady).toBeCloseTo(12.4, 1);
    expect(pricePosition(f.memo, steady)).toBe("inside");
  });

  it.each(each)("%s: the note names each figure in two sentences", (_, f, note) => {
    for (const value of [f.seller, f.supported, f.memo.ebitda, f.lbo.price, f.ask, ...f.memo.range]) {
      expect(note).toMatch(new RegExp(`\\$${String(value).replace(".", "\\.")}(\\.0)?M`));
    }
    expect(note.match(/\.(\s|$)/g)).toHaveLength(2);
    expect(note).not.toMatch(/undefined|NaN|\$--|-\$|\u2014/);
  });
});
