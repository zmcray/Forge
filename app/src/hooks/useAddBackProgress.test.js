// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import useAddBackProgress, {
  addBackStatus, commitRun, restartAddBacks, saveRuling,
} from "./useAddBackProgress";

const ID = "summit-hvac";
const KEY = "forge-addbacks";
// Unmounts each time, so every read comes from storage.
const read = () => {
  const { result, unmount } = renderHook(() => useAddBackProgress());
  const record = result.current.getRecord(ID);
  unmount();
  return record;
};
const seed = (record) => localStorage.setItem(KEY, JSON.stringify({ companies: { [ID]: record } }));

describe("useAddBackProgress", () => {
  beforeEach(() => {
    localStorage.clear();
    read(); // a write with no subscriber leaves the store loaded; unmounting resets it
  });

  it("starts empty", () => {
    expect(read()).toEqual({ rulings: {}, score: null, firstScore: null, run: 0, retry: false });
    expect(addBackStatus(read())).toBe("new");
  });

  it("merges changes to one ruling and rehydrates them on remount", () => {
    saveRuling(ID, "rent", { ruling: "resize", amount: 0.1 });
    saveRuling(ID, "rent", { reason: "Comps are lower" });
    expect(read().rulings.rent).toEqual({ ruling: "resize", amount: 0.1, reason: "Comps are lower" });
    expect(addBackStatus(read())).toBe("started");
  });

  it("closes a run once and then refuses changes", () => {
    saveRuling(ID, "rent", { ruling: "accept" });
    expect(commitRun(ID, 0, 4)).toBe(true);
    expect(commitRun(ID, 0, 2)).toBe(false);
    saveRuling(ID, "rent", { ruling: "reject" });
    expect(read()).toMatchObject({ score: 4, rulings: { rent: { ruling: "accept" } } });
    expect(addBackStatus(read())).toBe("finished");
  });

  it("sees a run that another tab closed", () => {
    saveRuling(ID, "rent", { ruling: "accept" });
    seed({ rulings: {}, score: 3, run: 0 });
    expect(commitRun(ID, 0, 5)).toBe(false);
    expect(read().score).toBe(3);
  });

  it("restart clears the work, marks a retry, and blocks a commit from the old run", () => {
    commitRun(ID, 0, 4);
    restartAddBacks(ID);
    expect(read()).toEqual({ rulings: {}, score: null, firstScore: 4, run: 1, retry: true });
    expect(commitRun(ID, 0, 5)).toBe(false);
    expect(commitRun(ID, 1, 5)).toBe(true);
    expect(read()).toMatchObject({ score: 5, firstScore: 4 });
  });

  it("collapses corrupt records to safe values", () => {
    seed({ rulings: { a: null, b: { ruling: "maybe", amount: "9", reason: 4 } }, score: 11, run: "x" });
    expect(read()).toEqual({
      rulings: { b: { ruling: null, amount: null, reason: "" } }, score: null, firstScore: null, run: 0, retry: false,
    });
    seed({ rulings: "junk" });
    expect(read().rulings).toEqual({});
    localStorage.setItem(KEY, "{broken");
    expect(read().rulings).toEqual({});
  });
});
