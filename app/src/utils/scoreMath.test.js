import { describe, it, expect } from "vitest";
import {
  average, averageScore, numericAccuracy, attemptedCompanyIds, caseProgress, answerLog, skillStanding, skillsByType, mastery, weakSkills,
} from "./scoreMath";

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

describe("cases attempted", () => {
  const sessions = [
    { companyId: "quickfire", date: "2026-07-01", questions: [{ score: 5, type: "quick-screen", atomType: "quick-screen" }] },
    { companyId: "review", date: "2026-07-01", questions: [{ score: 4, type: "lever", atomType: "lever" }] },
    { companyId: "b", date: "2026-07-01", questions: [{ score: 4, type: "opportunity-ranking", atomType: "opportunity-ranking" }] },
    {
      companyId: "a", date: "2026-07-01", questions: [
        { score: 1, atomType: "company-question", atomId: "a-q1", timestamp: "2026-07-01T10:00:00Z" },
        { score: 2, atomType: "company-question", atomId: "a-q2", timestamp: "2026-07-01T10:05:00Z" },
        { score: 5, atomType: "company-question", atomId: "a-q1", timestamp: "2026-07-01T11:00:00Z" },
      ],
    },
  ];

  it("ignores Quick Screen, Review self-marks and Consult", () => {
    expect(attemptedCompanyIds(sessions)).toEqual(new Set(["a"]));
  });

  it("counts different questions and averages the latest score on each", () => {
    expect(caseProgress(sessions)).toEqual(new Map([["a", { answered: 2, avg: 3.5 }]]));
  });
});

describe("answerLog", () => {
  it("orders entries across sessions by time, falling back to the session date", () => {
    const log = answerLog([
      { companyId: "b", date: "2026-07-05", questions: [{ type: "risk", score: 3 }] },
      { companyId: "a", date: "2026-07-01", questions: [{ type: "metric", score: 4, timestamp: "2026-07-01T10:00:00Z" }] },
    ]);
    expect(log.map((e) => [e.companyId, e.score])).toEqual([["a", 4], ["b", 3]]);
  });
});

describe("skillStanding", () => {
  it("averages only the last five answers", () => {
    expect(skillStanding([1, 1, 1, 5, 5, 5, 5, 5]).recent).toBe(5);
  });

  it("reads the trend from the answers just before, once there are four", () => {
    expect(skillStanding([1, 5, 5]).trend).toBeNull();
    expect(skillStanding([2, 2, 4, 4]).trend).toBe("up");
    expect(skillStanding([4, 4, 2, 2]).trend).toBe("down");
    expect(skillStanding([3, 3, 3, 3]).trend).toBe("flat");
  });
});

describe("weakSkills", () => {
  it("lists case skills under 3 on their last five answers, weakest first", () => {
    const skills = skillsByType([
      ...[1, 1, 1, 1, 1, 4, 4, 4, 4, 4].map((score) => ({ type: "metric", score })), // recovered
      ...[2, 3].map((score) => ({ type: "thesis", score })),
      ...[1, 2].map((score) => ({ type: "risk", score, atomType: "company-question" })),
      ...[1, 1].map((score) => ({ type: "valuation", score, atomType: "lever" })), // Learn
      { type: "diagnostic", score: 1 }, // one answer is not a skill
    ]);
    expect(weakSkills(skills)).toEqual([{ type: "risk", avg: 1.5, count: 2 }, { type: "thesis", avg: 2.5, count: 2 }]);
    expect(skills.lever.count).toBe(2);
  });
});

describe("mastery", () => {
  const TYPES = ["metric", "adjustment", "valuation", "risk", "diagnostic", "thesis"];
  const skills = (scores, count = 3) =>
    Object.fromEntries(scores.map((score, i) => [TYPES[i], skillStanding(Array(count).fill(score))]));

  it("keeps 200 answers scoring 1/5 at the lowest level", () => {
    const log = Array.from({ length: 200 }, (_, i) => ({ type: TYPES[i % 6], score: 1 }));
    expect(mastery(skillsByType(log))).toMatchObject({ level: "Beginner", index: 0 });
  });

  it("starts at the lowest level with no answers and says what is next", () => {
    expect(mastery({})).toEqual({
      level: "Beginner", index: 0, next: { name: "Junior Analyst", skills: 2, score: 2.5, have: 0 },
    });
  });

  it("needs breadth: one excellent skill does not advance", () => {
    expect(mastery(skills([5], 100)).level).toBe("Beginner");
  });

  it("does not count a skill with a single answer", () => {
    expect(mastery(skills([5, 5, 5, 5, 5, 5], 1)).level).toBe("Beginner");
  });

  it("advances with score and breadth, and tops out with all six strong", () => {
    expect(mastery(skills([3, 3])).level).toBe("Junior Analyst");
    expect(mastery(skills([3, 3, 3, 3])).level).toBe("Analyst");
    expect(mastery(skills([4, 4, 4, 4, 4, 2])).level).toBe("Senior Analyst");
    expect(mastery(skills([4, 4, 4, 4, 4, 4]))).toMatchObject({ level: "Associate", next: null });
  });

  it("never drops a level for trying a new skill and doing badly", () => {
    expect(mastery(skills([3, 3, 3, 3, 1])).level).toBe("Analyst");
  });

  it("ignores Quick Screen and Learn categories", () => {
    const other = { "quick-screen": skillStanding([5, 5]), lever: skillStanding([5, 5]) };
    expect(mastery(other).level).toBe("Beginner");
  });
});
