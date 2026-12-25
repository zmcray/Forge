import { describe, expect, it } from "vitest";
import {
  MAX_SECTION_CHARS, MEMO_SECTIONS, PRICE_LIMITS, countWords, isDenseMemo, memoProblems, memoToMarkdown, memoToPlainText,
  normalizeMemo, tieOut,
} from "./memoFormat";
import { COMPANIES } from "../data/companies";
import { askingPrice } from "../data/memoCases";

const words = (n) => Array(n).fill("word").join(" ");
const good = (change = {}) =>
  normalizeMemo({
    recommendation: "lower",
    ebitda: 3,
    multiple: 5,
    ev: 15,
    sections: Object.fromEntries(MEMO_SECTIONS.map(({ key }) => [key, words(10)])),
    ...change,
  });
const messages = (memo, ask = 19.5) => memoProblems(memo, ask).map((p) => p.message);

describe("tieOut", () => {
  it.each([
    [3, 5, 15, true],
    [2.15, 7, 15.1, true], // 15.05 rounded up
    [3.9, 5.1, 20, true], // $20M is 5.128x, written to one decimal
    [3, 5, 16, false],
    [3.9, 5, 15, false],
  ])("$%dM at %dx against $%dM", (ebitda, multiple, ev, ties) => {
    expect(tieOut({ ebitda, multiple, ev }).ties).toBe(ties);
  });

  it("waits for all three numbers", () => {
    expect(tieOut({ ebitda: 3, multiple: null, ev: 15 })).toBeNull();
  });
});

describe("memoProblems", () => {
  it("passes a complete memo and flags an empty one field by field", () => {
    expect(messages(good())).toEqual([]);
    expect(memoProblems(normalizeMemo(null), 19.5).map((p) => p.field)).toEqual([
      "recommendation", "numbers", ...MEMO_SECTIONS.map((s) => s.key),
    ]);
  });

  it("names the arithmetic when the price does not tie", () => {
    expect(messages(good({ ev: 21 }))).toEqual([
      "The price does not tie: 5.0x times $3.0M is $15.0M, not $21.0M.",
    ]);
  });

  it("holds the recommendation to its price", () => {
    expect(messages(good({ ebitda: 3.9, ev: 19.5 }))[0]).toMatch(/not below the \$19.5M ask/);
    expect(messages(good({ recommendation: "proceed" }))[0]).toMatch(/below the \$19.5M ask/);
    expect(messages(good({ recommendation: "proceed", ebitda: 3.9, ev: 19.5 }))).toEqual([]);
    // 5 x 4.55 is 22.75; the ask shows as 22.8
    expect(messages(good({ recommendation: "proceed", ebitda: 4.55, ev: 22.75 }), 22.8)).toEqual([]);
  });

  it("lets a pass leave the price out, but not half of it", () => {
    const pass = { recommendation: "pass", ebitda: null, multiple: null, ev: null };
    expect(messages(good(pass))).toEqual([]);
    expect(messages(good({ ...pass, ev: 12 }))).toHaveLength(1);
    expect(messages(good({ ...pass, recommendation: "lower" }))).toHaveLength(1);
  });

  it("catches a price typed in $K, or a runaway multiple", () => {
    expect(messages(good({ multiple: 6, ebitda: 5500, ev: 33000 }))).toEqual([
      "Enter EBITDA and enterprise value in $M, not $K. $5,500K is 5.5.",
    ]);
    expect(messages(good({ multiple: 5500, ebitda: 6, ev: 33000 }))[0]).toMatch(/multiple in turns/);
    const { ebitda, multiple, ev } = PRICE_LIMITS;
    for (const c of COMPANIES) {
      const ask = askingPrice(c);
      expect([ask.ebitda < ebitda / 2, ask.multiple < multiple / 2, ask.ev < ev / 2]).toEqual([true, true, true]);
      expect(ask.ebitda * 1000).toBeGreaterThan(ebitda);
    }
  });

  it("blocks a pass whose price field cannot be read", () => {
    const pass = good({ recommendation: "pass", ebitda: null, multiple: null, ev: null });
    expect(memoProblems(pass, 19.5, "Multiple")).toEqual([
      { field: "numbers", message: "Multiple: enter one number, not text or a range." },
    ]);
  });

  it("rejects zero and negative prices", () => {
    expect(messages(good({ ebitda: -3, multiple: -5 }))[0]).toMatch(/above zero/);
  });

  it("enforces both ends of the word limit, and a character cap", () => {
    const { maxWords } = MEMO_SECTIONS[0];
    const at = (text) => messages(good({ sections: { ...good().sections, price: text } }));
    expect(at(words(maxWords))).toEqual([]);
    expect(at(words(maxWords + 2))).toEqual([`Price rationale: 2 over the ${maxWords} word limit.`]);
    expect(at("too short")[0]).toMatch(/at least 8 words/);
    expect(at(`${words(10)} ${"x".repeat(MAX_SECTION_CHARS)}`)[0]).toMatch(/characters/);
  });
});

describe("text", () => {
  it("counts words across any whitespace", () => {
    expect(countWords("  a\n\nb\tc  ")).toBe(3);
    expect(countWords(" ")).toBe(0);
  });

  it("writes Markdown with every section, and plain text without marks", () => {
    const md = memoToMarkdown({ name: "Coastal" }, good());
    expect(md).toMatch(/^# Investment committee memo: Coastal\n/);
    expect(md).toContain("**Price:** $15.0M enterprise value, 5.0x $3.0M EBITDA");
    for (const { title } of MEMO_SECTIONS) expect(md).toContain(`## ${title}\n\nword`);
    expect(memoToPlainText(good())).not.toMatch(/[#*]/);
  });

  it("prints smaller only when the lines need it", () => {
    expect(isDenseMemo(good())).toBe(false);
    expect(isDenseMemo(good({ sections: { ...good().sections, risks: "a\n".repeat(40) } }))).toBe(true);
  });

  it("turns corrupt values into an empty memo", () => {
    expect(normalizeMemo({ recommendation: "toString", ebitda: "3", ev: NaN, sections: [1] })).toEqual(
      normalizeMemo(null),
    );
  });
});
