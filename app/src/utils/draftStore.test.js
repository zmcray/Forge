// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import {
  DRAFTS_STORAGE_KEY, LEARN_DRAFT_KEY, addResult, draftStore, getDraft, openDraft, patchDraft, runStatus, saveCard,
} from "./draftStore";

const seed = (drafts) => localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify({ version: 1, drafts }));
const draft = (cards = {}, updatedAt = 1) => ({ runId: "r", updatedAt, cards });

beforeEach(() => {
  localStorage.clear();
  draftStore.setState(() => ({ version: 1, drafts: {} }));
});

describe("the draft cap", () => {
  it("never evicts the Learn draft, however many cases are opened", () => {
    openDraft(LEARN_DRAFT_KEY);
    saveCard(LEARN_DRAFT_KEY, "ebitda", { phase: "scored" });
    for (let i = 0; i < 30; i++) openDraft(`case-${i}`);
    expect(getDraft(LEARN_DRAFT_KEY).cards.ebitda).toEqual({ phase: "scored" });
    expect(Object.keys(draftStore.getSnapshot().drafts)).toHaveLength(21);
  });

  it("evicts empty drafts before typed input and ungraded answers", () => {
    const empty = Object.fromEntries(Array.from({ length: 18 }, (_, i) => [`case-${i}`, draft({}, 100 + i)]));
    seed({
      typed: draft({ q: { phase: "commit", text: "half" } }),
      ungraded: draft({ q: { phase: "reveal", committedText: "x" } }),
      ...empty,
    });
    openDraft("one-more");
    openDraft("two-more");
    expect(getDraft("typed")).not.toBeNull();
    expect(getDraft("ungraded")).not.toBeNull();
    expect(getDraft("case-0")).toBeNull();
  });
});

describe("runStatus", () => {
  const status = () => runStatus(getDraft("c"));

  it("follows a run from opened to closed", () => {
    expect(runStatus(null)).toBe("empty");
    openDraft("c");
    patchDraft("c", { order: ["a", "b"] });
    expect(status()).toBe("empty");
    saveCard("c", "a", { phase: "reveal", committedText: "x" });
    expect(status()).toBe("open");
    saveCard("c", "a", { phase: "scored" });
    addResult("c", { type: "risk", score: 3 });
    expect(status()).toBe("open");
    saveCard("c", "b", { phase: "scored" });
    expect(status()).toBe("finished");
    saveCard("c", "b", { phase: "commit", retry: true, text: "again" });
    expect(status()).toBe("open");
    patchDraft("c", { finished: true });
    expect(status()).toBe("finished");
  });

  it("keeps a closed run until its last grade lands", () => {
    openDraft("c");
    patchDraft("c", { closed: true });
    saveCard("c", "a", { phase: "reveal", committedText: "x" });
    expect(status()).toBe("finished");
    saveCard("c", "a", { phase: "scored" });
    expect(status()).toBe("closed");
  });
});

describe("a store nobody subscribes to", () => {
  it("sees another tab's change after its own write", () => {
    openDraft("mine");
    seed({ theirs: draft() });
    expect(getDraft("theirs")).not.toBeNull();
    expect(getDraft("mine")).toBeNull();
    expect(draftStore.getSnapshot()).toBe(draftStore.getSnapshot());
  });
});
