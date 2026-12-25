import { describe, it, expect } from "vitest";
import { average, averageScore, numericAccuracy, attemptedCompanyIds } from "./scoreMath";

describe("average", () => {
  it("returns null for an empty array", () => {
    expect(average([])).toBeNull();
  });

  it("averages a list of numbers", () => {
    expect(average([2, 3, 4])).toBe(3);
  });

  it("does not round", () => {
    expect(average([1, 2])).toBe(1.5);
  });
});

describe("averageScore", () => {
  it("returns null for an empty question list", () => {
    expect(averageScore([])).toBeNull();
  });

  it("averages the score field across question entries", () => {
    expect(averageScore([{ score: 5 }, { score: 3 }])).toBe(4);
  });
});

describe("numericAccuracy", () => {
  it("returns null when no question was numeric", () => {
    expect(numericAccuracy([])).toBeNull();
    expect(numericAccuracy([{ score: 4, delta: null, band: null }])).toBeNull();
  });

  it("counts exact and close bands whatever the unit", () => {
    const questions = [
      { delta: 0, unit: "days", band: "exact" },
      { delta: 3, unit: "$M", band: "close" },
      { delta: 0.4, unit: "$M", band: "way_off" },
      { delta: null },
    ];
    expect(numericAccuracy(questions)).toEqual({ within: 2, total: 3 });
  });

  it("derives the band from delta and unit for entries saved before band existed", () => {
    const questions = [
      { delta: 4, unit: "days" },
      { delta: 4, unit: "$M" },
    ];
    expect(numericAccuracy(questions)).toEqual({ within: 1, total: 2 });
  });
});

describe("attemptedCompanyIds", () => {
  it("returns an empty set for no sessions", () => {
    expect(attemptedCompanyIds([])).toEqual(new Set());
  });

  it("collects companyIds from sessions with at least one question, deduped", () => {
    const sessions = [
      { companyId: "a", questions: [{ score: 4 }] },
      { companyId: "a", questions: [{ score: 2 }] },
      { companyId: "b", questions: [] },
      { companyId: "c", questions: [{ score: 5 }] },
    ];
    expect(attemptedCompanyIds(sessions)).toEqual(new Set(["a", "c"]));
  });
});
