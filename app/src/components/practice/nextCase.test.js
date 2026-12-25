import { describe, it, expect } from "vitest";
import { skillsByType, weakSkills } from "../../utils/scoreMath";
import { recommendNextCase } from "./nextCase";

const co = (id, difficulty, ...types) => ({ id, difficulty, name: id, questions: types.map((type) => ({ type })) });
const companies = [co("a", 1, "metric"), co("b", 1, "risk"), co("c", 3, "thesis"), co("d", 2, "thesis")];
// Through the shared rule, as useScoring does, so the two cannot drift apart.
const pick = ({ scores = {}, ...args }) => {
  const log = Object.entries(scores).flatMap(([type, list]) => list.map((score) => ({ type, score })));
  return recommendNextCase({
    companies, currentId: "a", attemptedIds: new Set(), weakSpots: weakSkills(skillsByType(log)), ...args,
  });
};

describe("recommendNextCase", () => {
  it("prefers an unattempted case that trains the weakest type, easiest first", () => {
    const next = pick({ scores: { thesis: [2, 2], risk: [2, 3], metric: [5, 5] } });
    expect(next).toMatchObject({ company: { id: "d" }, weakest: { type: "thesis", avg: 2 }, unattempted: true });
  });
  it("trains the weakest type even when only attempted cases have it", () => {
    const next = pick({ scores: { risk: [1, 1] }, attemptedIds: new Set(["b"]) });
    expect(next).toMatchObject({ company: { id: "b" }, unattempted: false });
  });
  it("does not call a type weak on one answer", () => {
    expect(pick({ scores: { thesis: [1] } })).toMatchObject({ company: { id: "b" }, weakest: null });
  });
  it("passes over a weak type no other case asks", () => {
    expect(pick({ scores: { metric: [1, 1], thesis: [2, 2] } }).weakest.type).toBe("thesis");
    expect(pick({ scores: { metric: [1, 1] } })).toMatchObject({ company: { id: "b" }, weakest: null, unattempted: true });
  });
  it("ignores a type that is already strong, and copes with no scores", () => {
    expect(pick({ scores: { thesis: [5, 5] } })).toMatchObject({ company: { id: "b" }, weakest: null });
    expect(pick({ weakSpots: null })).toMatchObject({ company: { id: "b" }, weakest: null });
  });
  it("never recommends the case just finished", () => {
    expect(pick({ companies: [companies[0]] })).toBeNull();
  });
});
