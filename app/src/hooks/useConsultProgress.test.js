// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import useConsultProgress, {
  consultStatus,
  hasScored,
  patchConsult,
  restartConsult,
  saveConsultGrade,
} from "./useConsultProgress";
import { getDraft, openDraft, saveCard } from "../utils/draftStore";

const ID = "summit-hvac";
const read = () => renderHook(() => useConsultProgress()).result.current.getRecord(ID);

describe("useConsultProgress", () => {
  beforeEach(() => localStorage.clear());

  it("starts empty", () => {
    expect(read()).toMatchObject({ stage: "decompose", text: "", committed: false, picks: [], rankScore: null });
    expect(consultStatus(read())).toBe("new");
  });

  it("persists a patch and rehydrates it on remount", () => {
    patchConsult(ID, { text: "typed", stage: "rank", picks: ["a"] });
    expect(read()).toMatchObject({ text: "typed", stage: "rank", picks: ["a"] });
    expect(consultStatus(read())).toBe("started");
    expect(JSON.parse(localStorage.getItem("forge-consult")).companies[ID].text).toBe("typed");
  });

  it("is finished once the ranking is scored", () => {
    patchConsult(ID, { rankScore: 3 });
    expect(consultStatus(read())).toBe("finished");
  });

  it("re-renders subscribers on a write", () => {
    const { result } = renderHook(() => useConsultProgress());
    act(() => patchConsult(ID, { text: "live" }));
    expect(result.current.getRecord(ID).text).toBe("live");
  });

  it("collapses bad stored values to safe ones", () => {
    localStorage.setItem(
      "forge-consult",
      JSON.stringify({ companies: { [ID]: { text: 4, picks: "x", stage: "?", rankScore: "5" } } }),
    );
    expect(read()).toMatchObject({ text: "", picks: [], stage: "decompose", rankScore: null });
  });

  it("carries over a decomposition typed before this store existed", () => {
    const draft = openDraft(`consult:${ID}`);
    saveCard(`consult:${ID}`, "decompose", { phase: "commit", text: "old typing" }, draft.runId);
    expect(read().text).toBe("old typing");
    patchConsult(ID, { picks: ["a"] });
    expect(read()).toMatchObject({ text: "old typing", picks: ["a"] });
  });

  it("restart clears the work and marks the next run as a retry", () => {
    openDraft(`consult:${ID}`);
    patchConsult(ID, { text: "t", committed: true, runId: "r1", picks: ["a"], rankScore: 4 });
    restartConsult(ID);
    expect(read()).toMatchObject({ text: "", committed: false, picks: [], rankScore: null, retry: true });
    expect(getDraft(`consult:${ID}`)).toBeNull();
  });

  it("drops a grade that belongs to an earlier run", () => {
    patchConsult(ID, { committed: true, runId: "r2" });
    saveConsultGrade(ID, "r1", { score: 1 });
    expect(read().result).toBeNull();
    saveConsultGrade(ID, "r2", { score: 4 });
    expect(read().result).toEqual({ score: 4 });
  });

  it("knows when a stage was already scored", () => {
    const sessions = [{ questions: [{ atomId: "stage2-rank-x" }] }];
    expect(hasScored(sessions, "stage2-rank-x")).toBe(true);
    expect(hasScored(sessions, "stage2-rank-y")).toBe(false);
  });
});
