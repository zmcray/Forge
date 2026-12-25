// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import useMemoProgress, {
  editMemo, finishMemo, memoStatus, reopenMemo, restartMemo, reviseMemo, setSelfScore,
  startSelfScore, submitMemo,
} from "./useMemoProgress";
import { MEMO_RUBRIC } from "../utils/memoRubric";

const ID = "summit-hvac";
const read = () => renderHook(() => useMemoProgress()).result.current.getRecord(ID);
/** Stored by something else, as another tab would. */
const save = (record) => {
  localStorage.setItem("forge-memo", JSON.stringify({ companies: { [ID]: record } }));
  act(() => window.dispatchEvent(new StorageEvent("storage", { key: "forge-memo" })));
};

describe("useMemoProgress", () => {
  beforeEach(() => localStorage.clear());

  it("saves each edit and reads it back on remount", () => {
    editMemo(ID, { ebitda: 5.5 });
    editMemo(ID, { sections: { thesis: "a" } });
    editMemo(ID, { sections: { risks: "b" } });
    expect(read().memo).toMatchObject({ ebitda: 5.5, sections: { thesis: "a", risks: "b", price: "" } });
    expect(memoStatus(read())).toBe("started");
  });

  it("re-renders on a write", () => {
    const { result } = renderHook(() => useMemoProgress());
    act(() => editMemo(ID, { recommendation: "pass" }));
    expect(result.current.getRecord(ID).memo.recommendation).toBe("pass");
  });

  it("freezes the memo once submitted, and submits once", () => {
    editMemo(ID, { ebitda: 5.5 });
    expect(submitMemo(ID)).toBe(true);
    expect(submitMemo(ID)).toBe(false);
    editMemo(ID, { ebitda: 9 });
    expect(read()).toMatchObject({ phase: "grading", memo: { ebitda: 5.5 } });
  });

  it("finishes a run once, and only the current run", () => {
    submitMemo(ID);
    const { runId } = read();
    expect(finishMemo(ID, "old", { score: 1 })).toBeNull();
    expect(finishMemo(ID, runId, { score: 4 })).toMatchObject({ retry: false });
    expect(finishMemo(ID, runId, { score: 2 })).toBeNull();
    expect(read()).toMatchObject({ phase: "done", score: 4, firstScore: 4 });
  });

  it("keeps the first score through a revision, which is a retry", () => {
    editMemo(ID, { ebitda: 5.5 });
    submitMemo(ID);
    finishMemo(ID, read().runId, { score: 2 });
    reviseMemo(ID);
    expect(read()).toMatchObject({ phase: "write", retry: true, memo: { ebitda: 5.5 } });
    submitMemo(ID);
    expect(finishMemo(ID, read().runId, { score: 5 }).retry).toBe(true);
    expect(read()).toMatchObject({ score: 5, firstScore: 2 });
  });

  it("does not call it a retry when nothing was revealed", () => {
    submitMemo(ID);
    reopenMemo(ID);
    expect(read()).toMatchObject({ phase: "write", retry: false });
    restartMemo(ID);
    expect(read().retry).toBe(false);
  });

  it("counts self-scoring as having seen the reference", () => {
    submitMemo(ID);
    startSelfScore(ID);
    setSelfScore(ID, "thesis", 3);
    expect(read()).toMatchObject({ phase: "self", selfScores: { thesis: 3, risks: null } });
    reopenMemo(ID);
    expect(read().phase).toBe("self");
    restartMemo(ID);
    expect(read()).toMatchObject({ phase: "write", retry: true });
  });

  it("collapses corrupt records to safe ones", () => {
    save({ phase: "done", runId: "r", score: "5", memo: [], grade: { overall: 5, dimensions: {} } });
    expect(read()).toMatchObject({ phase: "write", score: null, grade: null });
    save({ phase: "?", retry: "yes", selfScores: { thesis: 9 } });
    expect(read()).toMatchObject({ phase: "write", retry: false, selfScores: { thesis: null } });
    save({ phase: "done", runId: "r", score: 4, grade: { overall: 4, dimensions: Object.fromEntries(MEMO_RUBRIC.map((d) => [d.key, { score: 4 }])) } });
    expect(read()).toMatchObject({ phase: "done", grade: null });
  });
});
