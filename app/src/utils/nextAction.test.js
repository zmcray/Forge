// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { COMPANIES } from "../data/companies";
import { getNextAction } from "./nextAction";
import { addResult, draftStore, openDraft, patchDraft, saveCard } from "./draftStore";

const session = (companyId, score = 4) => ({
  companyId, date: "2026-07-01", questions: [{ type: "metric", score, atomId: `${companyId}-q1`, atomType: "company-question" }],
});
const next = (input = {}) =>
  getNextAction({ sessions: [], dueCount: 0, drafts: draftStore.getSnapshot().drafts, ...input });

beforeEach(() => {
  localStorage.clear();
  draftStore.setState(() => ({ version: 1, drafts: {} }));
});

describe("getNextAction", () => {
  it("sends a new user to the first case", () => {
    expect(next()).toMatchObject({ cta: "Start your first case", route: "/practice/summit-hvac" });
  });

  it("resumes an unfinished case before anything else", () => {
    openDraft("coastal-foods");
    patchDraft("coastal-foods", { order: ["a", "b", "c", "d"] });
    addResult("coastal-foods", { type: "metric", score: 4 });
    saveCard("coastal-foods", "b", { phase: "commit", text: "half an answer" });
    expect(next({ dueCount: 3 })).toMatchObject({
      id: "resume", route: "/practice/coastal-foods",
      description: "1 of 4 answered, 1 answer waiting to be submitted.",
    });
  });

  it("resumes a scenario at its own address", () => {
    openDraft("summit-flat-growth");
    addResult("summit-flat-growth", { type: "thesis", score: 3 });
    expect(next().route).toBe("/practice/summit-hvac?scenario=summit-flat-growth");
  });

  it("resumes a started consulting exercise once no case is open", () => {
    const consultStarted = ["coastal-foods"];
    expect(next({ consultStarted, dueCount: 3 })).toMatchObject({ id: "resume", route: "/consult/coastal-foods" });
    openDraft("summit-hvac");
    addResult("summit-hvac", { type: "metric", score: 4 });
    expect(next({ consultStarted }).route).toBe("/practice/summit-hvac");
  });

  it("ignores a case that was only opened, and drafts that are not cases", () => {
    openDraft("coastal-foods");
    openDraft("review:summit-hvac-q1");
    saveCard("review:summit-hvac-q1", "summit-hvac-q1", { phase: "commit", text: "typing" });
    expect(next().id).toBe("first-case");
  });

  it("puts a finished case behind due reviews and calls it results", () => {
    const sessions = [session("coastal-foods")];
    openDraft("coastal-foods");
    patchDraft("coastal-foods", { order: ["a"] });
    addResult("coastal-foods", { type: "metric", score: 4 });
    saveCard("coastal-foods", "a", { phase: "scored", selfScore: 4 });
    expect(next({ sessions, dueCount: 2 }).id).toBe("review");
    expect(next({ sessions })).toMatchObject({ id: "results", cta: "See your results", route: "/practice/coastal-foods" });
    patchDraft("coastal-foods", { closed: true });
    expect(next({ sessions }).id).toBe("next-case");
  });

  it("resumes a case whose only answer still waits for its grade", () => {
    openDraft("coastal-foods");
    saveCard("coastal-foods", "a", { phase: "reveal", committedText: "x" });
    expect(next()).toMatchObject({ id: "resume", description: "1 answer waiting for a grade." });
  });

  it("offers due reviews next, then the easiest untried case", () => {
    const sessions = [session("summit-hvac")];
    expect(next({ sessions, dueCount: 2 })).toMatchObject({ id: "review", title: "2 items to review", route: "/review" });
    expect(next({ sessions })).toMatchObject({ id: "next-case", route: "/practice/bright-dental" });
  });

  it("does not call a returning Quick Screen user new", () => {
    const sessions = [{ companyId: "quickfire", date: "2026-07-01", questions: [{ type: "quick-screen", score: 5, atomType: "quick-screen" }] }];
    expect(next({ sessions })).toMatchObject({ id: "next-case", route: "/practice/summit-hvac" });
  });

  it("retries the weakest case once every case has been tried", () => {
    const sessions = COMPANIES.map((c) => session(c.id, c.id === "apex-logistics" ? 1 : 4));
    expect(next({ sessions })).toMatchObject({ id: "retry-case", route: "/practice/apex-logistics" });
  });
});
