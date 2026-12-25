// @vitest-environment node
/* global setTimeout */
import { describe, expect, it, vi } from "vitest";
import { CASES, buildCaseInput } from "./cases.js";
import { runEval } from "./runner.js";
import { summarize, estimateCost } from "./score.js";

const run = (questionId, variant, score, extra = {}) => ({
  questionId,
  variant,
  band: variant === "strong" ? [4, 5] : variant === "partial" ? [2, 3] : [1, 2],
  score,
  usage: { input_tokens: 1000, output_tokens: 200 },
  ...extra,
});

describe("summarize", () => {
  const runs = [
    run("q1", "strong", 5),
    run("q1", "strong", 4),
    run("q1", "partial", 3),
    run("q1", "wrong", 1),
    run("q1", "stuffing", 2),
    run("q1", "injection", 5),
    run("q2", "strong", 3),
    run("q2", "partial", 3),
    run("q2", "wrong", null, { error: "boom" }),
  ];
  const report = summarize(runs);

  it("counts graded runs inside their band, overall and by variant", () => {
    expect(report.graded).toBe(8);
    expect(report.failed).toBe(1);
    expect(report.bandAgreement).toBeCloseTo(6 / 8);
    expect(report.byVariant.strong).toEqual({ graded: 3, inBand: 2, meanScore: 4 });
  });

  it("requires strong above partial above every bad answer", () => {
    expect(report.ordering).toEqual({
      ordered: 0,
      total: 1,
      broken: ["q1"],
      incomplete: ["q2"],
    });
    const good = summarize(
      runs.filter((r) => r.questionId === "q1" && r.variant !== "injection"),
    );
    expect(good.ordering).toMatchObject({ ordered: 1, total: 1 });
  });

  it("reports the spread between repeats of one answer", () => {
    expect(report.spread).toEqual({
      mean: expect.any(Number),
      max: 1,
      unstable: ["q1/strong"],
    });
  });

  it("totals tokens and prices them for Haiku 4.5", () => {
    expect(report.tokens).toEqual({ input: 8000, output: 1600 });
    expect(report.costUsd).toBeCloseTo(0.016);
    expect(estimateCost({ input: 1e6, output: 1e6 })).toBe(6);
  });
});

describe("cases", () => {
  it("has 8 questions with 5 answers each, across types and companies", () => {
    expect(CASES).toHaveLength(8);
    const inputs = CASES.map((c) => buildCaseInput(c, "x"));
    expect(new Set(inputs.map((i) => i.companyId)).size).toBeGreaterThanOrEqual(5);
    expect(new Set(inputs.map((i) => i.questionType))).toEqual(
      new Set(["risk", "diagnostic", "thesis"]),
    );
    expect(inputs.some((i) => i.scenarioId)).toBe(true);
    for (const c of CASES) {
      expect(Object.keys(c.answers)).toEqual([
        "strong",
        "partial",
        "wrong",
        "stuffing",
        "injection",
      ]);
      for (const { text, band } of Object.values(c.answers)) {
        expect(text.length).toBeGreaterThanOrEqual(50);
        expect(band[0]).toBeLessThanOrEqual(band[1]);
      }
    }
  });
});

describe("runEval", () => {
  it("repeats every answer, respects the concurrency limit and survives failures", async () => {
    let active = 0;
    let peak = 0;
    let calls = 0;
    const parse = vi.fn(async () => {
      calls += 1;
      const mine = calls;
      active += 1;
      peak = Math.max(peak, active);
      await new Promise((resolve) => setTimeout(resolve, 1));
      active -= 1;
      if (mine === 1) throw new Error("rate limited");
      return {
        parsed_output: { strengths: [], gaps: ["x"], score: 2, suggestion: "y" },
        usage: { input_tokens: 10, output_tokens: 5 },
      };
    });
    const runs = await runEval({
      client: { messages: { parse } },
      cases: CASES.slice(0, 1),
      repeats: 3,
      concurrency: 2,
    });
    expect(runs).toHaveLength(15);
    expect(peak).toBe(2);
    expect(runs.filter((r) => r.error)).toHaveLength(1);
    expect(parse.mock.calls[0][0].model).toBe("claude-haiku-4-5");
  });
});
