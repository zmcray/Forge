// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** The Web Locks behaviour this relies on: one holder a name, the rest queue. */
function fakeLocks() {
  const tails = new Map();
  return {
    request(name, work) {
      const run = (tails.get(name) ?? Promise.resolve()).then(work);
      tails.set(name, run.catch(() => {}));
      return run;
    },
  };
}
/** A fresh copy of the module, as a second tab has. */
const openTab = async () => {
  vi.resetModules();
  return import("./gradeRunner");
};
const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

describe("one graded run open in two tabs", () => {
  let run;
  const isPending = () => !run.done;
  const finish = () => { run.done = true; };

  beforeEach(() => {
    run = { done: false };
    vi.stubGlobal("navigator", { locks: fakeLocks() });
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends one request", async () => {
    let answer;
    const grade = vi.fn(() => new Promise((resolve) => { answer = resolve; }));
    const [a, b] = [await openTab(), await openTab()];
    a.startGrade("k", {}, finish, { grade, isPending });
    b.startGrade("k", {}, finish, { grade, isPending });
    await settle();
    expect(grade).toHaveBeenCalledTimes(1);
    answer({});
    await settle();
    expect(grade).toHaveBeenCalledTimes(1);
    expect([a.gradeStatus("k"), b.gradeStatus("k")]).toEqual(["success", "success"]);
  });

  it("takes over when the first tab ends without a grade", async () => {
    const [a, b] = [await openTab(), await openTab()];
    const failed = vi.fn(() => Promise.reject(new Error("gone")));
    const grade = vi.fn(() => Promise.resolve({}));
    a.startGrade("k", {}, finish, { grade: failed, isPending });
    b.startGrade("k", {}, finish, { grade, isPending });
    await settle();
    expect(grade).toHaveBeenCalledTimes(1);
    expect(run.done).toBe(true);
  });

  it("does not send a request cancelled while it waited", async () => {
    let answer;
    const [a, b] = [await openTab(), await openTab()];
    const grade = vi.fn(() => Promise.resolve({}));
    a.startGrade("k", {}, () => {}, { grade: () => new Promise((resolve) => { answer = resolve; }), isPending });
    b.startGrade("k", {}, finish, { grade, isPending });
    await settle();
    b.cancelGrade("k");
    answer({});
    await settle();
    expect(grade).not.toHaveBeenCalled();
  });
});
