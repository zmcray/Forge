import { describe, it, expect } from "vitest";
import { recommendNextCase, weakestType } from "./nextCase";

const co = (id, difficulty, ...types) => ({ id, difficulty, name: id, questions: types.map((type) => ({ type })) });
const companies = [co("a", 1, "metric"), co("b", 1, "risk"), co("c", 3, "thesis"), co("d", 2, "thesis")];
const pick = (args) =>
  recommendNextCase({ companies, currentId: "a", attemptedIds: new Set(), scoresByType: {}, ...args });

describe("weakestType", () => {
  it("takes the lowest average among types the cases ask", () => {
    expect(weakestType({ metric: [4, 4], thesis: [2], "opportunity-ranking": [1] }, companies)).toEqual({ type: "thesis", avg: 2 });
  });
  it("is null with no scores", () => expect(weakestType({}, companies)).toBeNull());
});

describe("recommendNextCase", () => {
  it("prefers an unattempted case that trains the weakest type, easiest first", () => {
    const next = pick({ scoresByType: { thesis: [2], metric: [5] } });
    expect(next.company.id).toBe("d");
    expect(next.weakest.type).toBe("thesis");
    expect(next.unattempted).toBe(true);
  });
  it("trains the weakest type even when only attempted cases have it", () => {
    const next = pick({ scoresByType: { risk: [1] }, attemptedIds: new Set(["b"]) });
    expect(next).toMatchObject({ company: { id: "b" }, unattempted: false });
  });
  it("falls back to any unattempted case", () => {
    const next = pick({ scoresByType: { metric: [1] } });
    expect(next).toMatchObject({ company: { id: "b" }, weakest: null, unattempted: true });
  });
  it("ignores a weakest type that is already strong", () => {
    expect(pick({ scoresByType: { thesis: [5] } })).toMatchObject({ company: { id: "b" }, weakest: null });
  });
  it("never recommends the case just finished", () => {
    expect(recommendNextCase({ companies: [companies[0]], currentId: "a", attemptedIds: new Set(), scoresByType: {} })).toBeNull();
  });
});
