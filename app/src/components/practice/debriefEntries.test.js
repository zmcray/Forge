import { describe, it, expect } from "vitest";
import { buildEntries, coveredFactors, entryBand, isMiss, summaryText } from "./debriefEntries";

const metric = { id: "q1", type: "metric", q: "Margin?", answer: "16.9%", expected: { value: 16.9, unit: "%" } };
const risk = { id: "q2", type: "risk", q: "Risks?", answer: "Concentration.", keywords: ["concentration", "owner"] };
const build = (cards = {}, results = [], grades = {}) =>
  buildEntries({ questions: [metric, risk], draft: { cards, results }, gradeStatus: (id) => grades[id] ?? null });

describe("buildEntries", () => {
  it("marks untouched, typed and committed questions", () => {
    const [a, b] = build({ q2: { phase: "commit", text: "typing" } });
    expect(a).toMatchObject({ key: "q1", number: 1, status: "empty" });
    expect(b).toMatchObject({ key: "q2", number: 2, status: "draft" });
  });

  it("reads a scored numeric answer with its band", () => {
    const [a] = build({ q1: { phase: "scored", committedNumeric: 15.5, committedText: "work", selfScore: 4 } });
    expect(a).toMatchObject({ status: "scored", score: 4, numeric: 15.5, answer: "work", retry: false });
    expect(entryBand(a).band).toBe("close");
  });

  it("tells a grade in flight from one that failed while nobody was looking", () => {
    const cards = { q2: { phase: "reveal", committedText: "x" } };
    expect(build(cards, [], { q2: "loading" })[1].status).toBe("grading");
    expect(build(cards, [], { q2: "error" })[1].status).toBe("unscored");
    expect(build({ q1: { phase: "reveal", committedNumeric: 1, needsSelfScore: true } })[0].status).toBe("unscored");
  });

  it("falls back to the first attempt while a retry is not submitted", () => {
    const results = [{ atomId: "q1", type: "metric", score: 1, answer: "3\nmy work", feedback: null }];
    const [a] = build({ q1: { phase: "commit", text: "", retry: true } }, results);
    expect(a).toMatchObject({ status: "scored", score: 1, numeric: 3, answer: "my work", retrying: true });
  });

  it("keeps the first score next to a finished retry", () => {
    const results = [{ atomId: "q1", type: "metric", score: 1, answer: "3" }];
    const [a] = build({ q1: { phase: "scored", committedNumeric: 16.9, selfScore: 5, retry: true } }, results);
    expect(a).toMatchObject({ score: 5, firstScore: 1, retry: true, retrying: false });
  });

  it("survives a missing draft", () => {
    expect(buildEntries({ questions: [metric], draft: null, gradeStatus: () => null })[0].status).toBe("empty");
  });
});

describe("isMiss", () => {
  const scored = (score, committedNumeric) =>
    build({ q1: { phase: "scored", selfScore: score, committedNumeric } })[0];
  it("counts low scores and numbers outside tolerance, however generous the self-score", () => {
    expect(isMiss(scored(3, 16.9))).toBe(true);
    expect(isMiss(scored(5, 40))).toBe(true);
    expect(isMiss(scored(4, 15.5))).toBe(false);
  });
  it("never counts an unanswered question as a miss", () => {
    expect(isMiss(build()[0])).toBe(false);
  });
});

describe("coveredFactors", () => {
  it("matches without regard to case", () => {
    expect(coveredFactors("Customer CONCENTRATION", risk.keywords)).toEqual([
      { factor: "concentration", covered: true },
      { factor: "owner", covered: false },
    ]);
  });
  it("tolerates missing text and keywords", () => {
    expect(coveredFactors(null, undefined)).toEqual([]);
  });
});

describe("summaryText", () => {
  const questions = [{ type: "metric", score: 4, unit: "%", band: "close", delta: 1 }];
  const company = { name: "Summit", industry: "HVAC" };
  it("leaves out a zero-minute time", () => {
    expect(summaryText({ company, questions, elapsedMinutes: 0 })).not.toMatch(/Time/);
    expect(summaryText({ company, questions, elapsedMinutes: 7 })).toMatch(/Time: 7 min \| Questions: 1/);
  });
  it("does not print a score when nothing was scored", () => {
    expect(summaryText({ company, questions: [], elapsedMinutes: 3 })).not.toMatch(/null|NaN|Avg/);
  });
});
