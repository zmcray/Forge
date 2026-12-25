import { describe, it, expect } from "vitest";
import {
  latestLearnScores,
  leverIdFromMathAtom,
  leverMathAtomId,
  scoreFromMisses,
} from "./learnScores";

describe("learnScores", () => {
  it("returns the latest graded score per atom and skips other types and self-marks", () => {
    const scores = latestLearnScores(
      [
        { atomId: "ex-1", atomType: "learn-exercise", type: "metric", score: 2 },
        { atomId: "ex-1", atomType: "learn-exercise", type: "metric", score: 4 },
        { atomId: "ex-1", atomType: "learn-exercise", type: "learn-exercise", score: 5 },
        { atomId: "ex-2", atomType: "concept", type: "risk", score: 1 },
        { atomId: null, atomType: null, type: "risk", score: 1 },
      ],
      "learn-exercise",
    );
    expect([...scores]).toEqual([["ex-1", 4]]);
  });

  it.each([[0, 5], [1, 4], [2, 3], [3, 2], [4, 1], [20, 1]])("%i misses scores %i", (misses, score) => {
    expect(scoreFromMisses(misses)).toBe(score);
  });

  it("round-trips the lever math atom id", () => {
    expect(leverIdFromMathAtom(leverMathAtomId("procurement"))).toBe("procurement");
    expect(leverIdFromMathAtom("procurement")).toBeNull();
  });
});
