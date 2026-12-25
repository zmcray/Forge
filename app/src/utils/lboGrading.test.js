import { describe, it, expect } from "vitest";
import { COMPANIES } from "../data/companies";
import { buildCaseModel } from "./lboMath";
import { LINE_COUNT, STAGES, keyValues } from "./lboLines";
import { gradeRun, gradeStage, summarizeRun } from "./lboGrading";

const cases = COMPANIES.map((c) => [c.id, buildCaseModel(c)]);
const model = buildCaseModel(COMPANIES[0]);
const rightVerdict = (m) => ({ decision: m.clearsHurdle ? "yes" : "no", driver: m.split.biggest });

/** Work the whole deal like a person: every line from their own rounded figures. */
function workByHand(m, decimals, override = {}) {
  const out = {};
  const key = keyValues(m);
  for (const { lines } of STAGES) {
    const v = { ...key };
    for (const line of lines) {
      const value = Number((override[line.id] ?? line.calc(v, m)).toFixed(line.unit === "%" ? 1 : decimals));
      v[line.id] = value;
      out[line.id] = String(value);
    }
  }
  return out;
}
const statuses = (lines) => Object.fromEntries(lines.map((l) => [l.id, l.status]));

describe("the key", () => {
  it.each(cases)("%s lines agree with the model", (_, m) => {
    const k = keyValues(m);
    expect(k.price).toBeCloseTo(m.entry.price, 10);
    expect(k.fees).toBeCloseTo(m.entry.fees, 10);
    expect(k.uses).toBeCloseTo(m.entry.totalUses, 10);
    expect(k.equity).toBeCloseTo(m.entry.equity, 10);
    expect(k.taxes1).toBeCloseTo(m.years[0].taxes, 10);
    for (const y of m.years) {
      expect(k[`fcf${y.year}`]).toBeCloseTo(y.freeCashFlow, 8);
      expect(k[`debt${y.year}`]).toBeCloseTo(y.closingDebt, 8);
    }
    expect(k.netDebt).toBeCloseTo(m.exit.netDebt, 8);
    expect(k.exitEquity).toBeCloseTo(m.exit.equity, 8);
    expect(k.moic).toBeCloseTo(m.exit.moic, 8);
    expect(k.irr).toBeCloseTo(m.exit.irr, 8);
  });
});

describe("hand rounding", () => {
  it.each(cases)("%s passes when every line is rounded to two decimals", (_, m) => {
    const run = gradeRun(m, workByHand(m, 2), rightVerdict(m));
    expect(run.lines.every((l) => l.status === "right")).toBe(true);
    expect(run.score).toBe(5);
  });

  it.each(cases)("%s passes when every line is rounded to one decimal", (_, m) => {
    const run = gradeRun(m, workByHand(m, 1), rightVerdict(m));
    expect(run.missed.map((l) => l.id)).toEqual([]);
    expect(run.score).toBe(5);
  });
});

describe("one rounded line among precise ones", () => {
  it.each(cases)("%s passes at one or two decimals", (_, m) => {
    const key = keyValues(m);
    STAGES.forEach(({ lines }, stage) => {
      for (const others of [1, 2, 6]) {
        const rest = Object.fromEntries(lines.map((l) => [l.id, key[l.id].toFixed(others)]));
        for (const line of lines) {
          for (const decimals of [1, 2]) {
            const typed = key[line.id].toFixed(decimals);
            const s = statuses(gradeStage(stage, m, { ...rest, [line.id]: typed }));
            expect([line.id, typed, s[line.id]]).toEqual([line.id, typed, "right"]);
          }
        }
      }
    });
  });
});

describe("common mistakes are caught on every case", () => {
  // Typed to two decimals. A slip that prints as the right figure is right; anything else is a miss.
  it.each(cases)("%s", (_, m) => {
    const key = keyValues(m);
    const right = workByHand(m, 2);
    STAGES.forEach(({ lines }, stage) => {
      for (const line of lines) {
        for (const [calc, message] of line.slips ?? []) {
          const typed = calc(key, m).toFixed(2);
          const result = gradeStage(stage, m, { ...right, [line.id]: typed }).find((l) => l.id === line.id);
          const same = typed === key[line.id].toFixed(2);
          expect([line.id, message, result.status]).toEqual([line.id, message, same ? "right" : "missed"]);
          // Two slips can print alike on a small company; either hint is fair.
          const alike = line.slips.filter(([other]) => other(key, m).toFixed(2) === typed).map(([, hint]) => hint);
          if (same) expect(result.slip).toBeNull();
          else expect(alike).toContain(result.slip);
        }
      }
    });
  });

  it("catches a slip that sits inside the pass band", () => {
    const right = workByHand(model, 2);
    const graded = gradeStage(0, model, { ...right, uses: "34.16" }).find((l) => l.id === "uses");
    expect(graded).toMatchObject({ status: "missed", slip: "This leaves out the minimum cash funded at close." });
    expect(statuses(gradeStage(0, model, { ...right, uses: "34.6" })).uses).toBe("right");
  });

  it("carries a wrong exit equity into MOIC instead of charging it twice", () => {
    for (const [, m] of cases) {
      const key = keyValues(m);
      const wrong = key.exitEv.toFixed(2);
      const moic = (Number(wrong) / m.entry.equity).toFixed(2);
      const s = statuses(gradeStage(3, m, { ...workByHand(m, 2), exitEquity: wrong, moic }));
      expect(s.moic).not.toBe("missed");
    }
  });

  it("always sees price less debt as the wrong equity check", () => {
    for (const [, m] of cases) {
      const inputs = { ...workByHand(m, 2), equity: (m.entry.price - m.entry.debt).toFixed(2) };
      expect(statuses(gradeStage(0, m, inputs)).equity).toBe("missed");
    }
  });
});

describe("carry-forward", () => {
  it("charges a wrong price once and credits every line built on it", () => {
    const inputs = workByHand(model, 2, { price: 40 });
    const graded = gradeStage(0, model, inputs);
    expect(statuses(graded)).toEqual({
      price: "missed", debt: "right", fees: "carried", uses: "carried", equity: "carried",
    });
    expect(graded[4].implied).toBeCloseTo(Number(inputs.equity), 1);
    expect(graded[4].key).toBeCloseTo(model.entry.equity, 8);
  });

  it("follows a wrong year 2 through interest, taxes and debt in later years", () => {
    const inputs = workByHand(model, 2, { fcf2: 5 });
    const s = statuses(gradeStage(2, model, inputs));
    expect(s.fcf2).toBe("missed");
    expect([s.debt2, s.debt3, s.debt4]).toEqual(["carried", "carried", "carried"]);
    expect(Object.values(s).filter((x) => x === "missed")).toHaveLength(1);
  });

  it("does not credit a second, new error on top of the first", () => {
    const inputs = { ...workByHand(model, 2, { price: 40 }), equity: "12" };
    expect(statuses(gradeStage(0, model, inputs)).equity).toBe("missed");
  });

  it("does not call accumulated rounding an error", () => {
    for (const [, m] of cases) {
      expect(gradeRun(m, workByHand(m, 1), rightVerdict(m)).lines.some((l) => l.status === "carried")).toBe(false);
    }
  });

  it("starts each stage from the correct figures", () => {
    const inputs = workByHand(model, 2, { debt: 30 });
    expect(gradeStage(1, model, inputs).every((l) => l.status === "right")).toBe(true);
  });

  it("carries debt that reaches zero into cash, not into negative debt", () => {
    const m = cases.find(([id]) => id === "vitality-vet")[1];
    expect(m.exit.debt).toBe(0);
    const inputs = workByHand(m, 2);
    expect(statuses(gradeStage(2, m, inputs)).debt5).toBe("right");
    const negative = (m.years[3].closingDebt - m.years[4].freeCashFlow).toFixed(2);
    expect(Number(negative)).toBeLessThan(0);
    expect(statuses(gradeStage(2, m, { ...inputs, debt5: negative })).debt5).toBe("missed");
  });

  it("accepts a call that follows from the learner's own wrong IRR", () => {
    const inputs = { ...workByHand(model, 2), irr: "12" };
    const run = gradeRun(model, inputs, { decision: "no", driver: model.split.biggest });
    expect(run.call.decision).toBe("carried");
    const contradicted = gradeRun(model, workByHand(model, 2), { decision: "no", driver: model.split.biggest });
    expect(contradicted.call.decision).toBe("missed");
    expect(contradicted.score).toBe(3);
  });
});

describe("score and summary", () => {
  it("follows the documented rule", () => {
    const right = workByHand(model, 2);
    const blank = (n) => {
      const ids = STAGES.flatMap((s) => s.lines.map((l) => l.id)).reverse().slice(0, n);
      return { ...right, ...Object.fromEntries(ids.map((id) => [id, ""])) };
    };
    const score = (n) => gradeRun(model, blank(n), rightVerdict(model)).score;
    expect(gradeRun(model, right, rightVerdict(model)).points).toBe(LINE_COUNT + 5);
    expect([score(0), score(3), score(4), score(7), score(8), score(13), score(14)]).toEqual([5, 5, 4, 4, 3, 3, 2]);
    expect(gradeRun(model, {}, {}).score).toBe(1);
  });

  it("names the missed lines first", () => {
    const inputs = workByHand(model, 2, { taxes1: 1.5 });
    const run = gradeRun(model, inputs, rightVerdict(model));
    const { feedback, answer } = summarizeRun(model, run, rightVerdict(model));
    expect(feedback.gaps).toHaveLength(1);
    expect(feedback.gaps[0]).toMatch(/^Year 1 cash taxes/);
    expect(feedback.suggestion).toMatch(/Year 1 cash taxes/);
    expect(answer).toMatch(/24 of 25 lines/);
  });

  it("survives odd input", () => {
    for (const inputs of [{}, { price: null }, { price: "abc", debt: 5 }]) {
      expect(() => summarizeRun(model, gradeRun(model, inputs, {}), {})).not.toThrow();
    }
  });
});
