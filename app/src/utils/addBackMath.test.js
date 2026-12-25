import { describe, it, expect } from "vitest";
import {
  amountError, amountFor, answerText, bridgeSchedule, buildFeedback, formatMoney, gradeSchedule,
} from "./addBackMath";

const perks = { id: "perks", title: "Perks", claimed: 0.4, ruling: "accept", supported: 0.4, lesson: "L1" };
const deals = { id: "deals", title: "Deal costs", claimed: 1, ruling: "reject", supported: 0, lesson: "L2" };
const comp = { id: "comp", title: "Owner pay", claimed: 2, ruling: "resize", supported: 1.5, range: [1.4, 1.6], lesson: "L3" };
const gain = { id: "gain", title: "Other income", offSchedule: true, claimed: 0, ruling: "resize", supported: -0.5, lesson: "L4" };
const clean = { id: "clean", title: "Rent", offSchedule: true, claimed: 0, ruling: "accept", supported: 0, lesson: "L5" };
const schedule = { reported: 4, multiple: 6, items: [perks, deals, comp, gain, clean] };

const accept = { ruling: "accept" };
const reject = { ruling: "reject" };
const resize = (amount) => ({ ruling: "resize", amount });
const right = { perks: accept, deals: reject, comp: resize(1.5), gain: resize(0.5), clean: accept };
const grade = (changes) => gradeSchedule(schedule, { ...right, ...changes });

describe("amountFor", () => {
  it("turns a ruling into dollars", () => {
    expect(amountFor(perks, accept)).toBe(0.4);
    expect(amountFor(perks, reject)).toBe(0);
    expect(amountFor(comp, resize(1.2))).toBe(1.2);
  });

  it("treats an amount on an unlisted item as a deduction, whatever its sign", () => {
    expect(amountFor(gain, resize(0.5))).toBe(-0.5);
    expect(amountFor(gain, resize(-0.5))).toBe(-0.5);
    expect(amountFor(gain, accept)).toBe(0);
  });

  it("is null until the ruling is complete", () => {
    expect(amountFor(perks, undefined)).toBeNull();
    expect(amountFor(comp, resize(null))).toBeNull();
  });
});

describe("net error", () => {
  it("leaves out what sits inside an accepted range, like the two totals", () => {
    const inRange = grade({ comp: resize(1.6) });
    expect(inRange).toMatchObject({ over: 0, under: 0, net: 0 });
    // $0.1M high inside the range and $0.4M cut: the total is $0.3M low, the mistakes $0.4M.
    expect(grade({ comp: resize(1.6), perks: reject })).toMatchObject({ over: 0, under: 0.4, net: -0.4 });
  });
});

describe("amountError", () => {
  it("keeps a resize between nothing and the seller's claim", () => {
    expect(amountError(comp, 1.5, 4)).toBeNull();
    expect(amountError(comp, 2, 4)).toBeNull();
    expect(amountError(comp, 2.1, 4)).toMatch(/\$2\.0M/);
    expect(amountError(comp, -1, 4)).not.toBeNull();
  });

  it("catches thousands typed into a deduction without giving away its size", () => {
    expect(amountError(gain, 0.5, 4)).toBeNull();
    expect(amountError(gain, 500, 4)).toMatch(/\$M/);
    expect(amountError(gain, 0, 4)).not.toBeNull();
    expect(amountError(gain, 500, 4)).not.toMatch(/0\.5/);
  });

  it("leaves an out of range amount unruled", () => {
    expect(bridgeSchedule(schedule, { ...right, gain: resize(500) })).toMatchObject({ ruled: 4, ready: false });
  });
});

describe("bridgeSchedule", () => {
  it("starts from reported EBITDA and counts only what has been ruled", () => {
    expect(bridgeSchedule(schedule, {})).toMatchObject({ reported: 4, seller: 7.4, yours: 4, ruled: 0, ready: false });
    expect(bridgeSchedule(schedule, { perks: accept })).toMatchObject({ yours: 4.4, ruled: 1 });
  });

  it("is ready once every item is ruled", () => {
    expect(bridgeSchedule(schedule, right)).toMatchObject({ yours: 5.4, ruled: 5, ready: true });
  });
});

describe("gradeSchedule", () => {
  it("gives 5 for the supported schedule", () => {
    expect(grade({})).toMatchObject({ score: 5, over: 0, under: 0, yours: 5.4, supported: 5.4, seller: 7.4 });
  });

  it("accepts any amount inside the tolerance", () => {
    const { rows, score } = grade({ comp: resize(1.4) });
    expect(rows[2]).toMatchObject({ verdict: "right", error: 0 });
    expect(score).toBe(5);
  });

  it("judges the dollars, not the button", () => {
    expect(grade({ perks: resize(0.4) }).rows[0].verdict).toBe("right");
    expect(grade({ deals: resize(0) }).rows[1].verdict).toBe("right");
  });

  it("keeps the two kinds of error apart instead of netting them", () => {
    const result = grade({ perks: reject, gain: accept });
    expect(result).toMatchObject({ over: 0.5, under: 0.4 });
    expect(result.rows[0]).toMatchObject({ verdict: "under", error: -0.4 });
    expect(result.rows[3]).toMatchObject({ verdict: "over", error: 0.5 });
  });

  // Accept-all is wrong by 1 + 0.5 + 0.5 = 2.0; reject-all by 0.4 + 1.5 + 0.5 = 2.4.
  it("scores error dollars against the better blanket answer", () => {
    expect(grade({ perks: reject })).toMatchObject({ blanket: 2, errorShare: 0.2, score: 4 });
    expect(grade({ gain: accept })).toMatchObject({ errorShare: 0.25, score: 4 });
    expect(grade({ deals: accept })).toMatchObject({ errorShare: 0.5, score: 3 });
    expect(grade({ deals: accept, gain: accept })).toMatchObject({ errorShare: 0.75, score: 2 });
  });

  it("gives 1 to waving everything through or striking everything", () => {
    const all = (entry) => Object.fromEntries(schedule.items.map((i) => [i.id, i.offSchedule ? accept : entry]));
    expect(gradeSchedule(schedule, all(accept)).score).toBe(1);
    expect(gradeSchedule(schedule, all(reject)).score).toBe(1);
  });

  it("weighs a wrong ruling by its dollars", () => {
    expect(grade({ perks: resize(0.3) }).score).toBe(5);
    expect(grade({ comp: reject }).score).toBe(2);
  });

  it("counts a missing ruling as no adjustment", () => {
    expect(gradeSchedule(schedule, {}).score).toBe(1);
  });
});

describe("feedback and answer text", () => {
  it("leads with the biggest miss and says what it did to the price", () => {
    const { strengths, gaps, suggestion } = buildFeedback(grade({ deals: accept, perks: reject }));
    expect(strengths).toHaveLength(3);
    expect(gaps[0]).toMatch(/^Deal costs.*\$1\.0M too much.*\$6\.0M/);
    expect(gaps[1]).toMatch(/^Perks.*\$0\.4M too little/);
    expect(suggestion).toBe("L2");
  });

  it("has no gaps for a clean schedule", () => {
    expect(buildFeedback(grade({})).gaps).toEqual([]);
  });

  it("records each ruling with its reason", () => {
    const text = answerText(schedule, { ...right, deals: { ruling: "reject", reason: "Every year" } });
    expect(text).toContain("Perks: accept, +$0.4M");
    expect(text).toContain("Deal costs: reject, $0.0M (Every year)");
    expect(text).toContain("Other income: deduct, -$0.5M");
    expect(text).toContain("Rent: no adjustment, $0.0M");
  });

  it("shows as many decimals as the figure needs", () => {
    expect(formatMoney(2)).toBe("$2.0M");
    expect(formatMoney(0.125)).toBe("$0.125M");
    expect(formatMoney(-0.24, { signed: true })).toBe("-$0.24M");
    expect(formatMoney(0.1 + 0.2, { signed: true })).toBe("+$0.3M");
  });
});
