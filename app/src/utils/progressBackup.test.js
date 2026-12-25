// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  PRE_IMPORT_BACKUP_KEY, exportProgress, importProgress, parseBackup,
} from "./progressBackup";
import { loadProgress } from "../hooks/useLearnProgress";

const scores = (atomId) =>
  JSON.stringify({ version: 2, sessions: [{ questions: [{ atomId }] }], streak: {} });
const file = (data) => JSON.stringify({ app: "forge", kind: "progress-backup", version: 1, data });

beforeEach(() => localStorage.clear());

describe("exportProgress", () => {
  it("collects every forge-* key except backups, and nothing else", () => {
    localStorage.setItem("forge-data", scores("a"));
    localStorage.setItem("forge-theme", "dark");
    localStorage.setItem("forge-data-v1-backup", "{}");
    localStorage.setItem("forge-notes-corrupt-backup", "{");
    localStorage.setItem("other-app", "x");
    expect(Object.keys(exportProgress().data).sort()).toEqual(["forge-data", "forge-theme"]);
  });
});

describe("parseBackup", () => {
  it.each([
    ["not json", "nope"],
    ["another app's file", JSON.stringify({ data: {} })],
    ["an empty backup", file({})],
    ["a foreign key", file({ "other-app": "x" })],
    ["a non-string value", file({ "forge-theme": 1 })],
    ["scores without sessions", file({ "forge-data": "{}" })],
    ["lesson visits that are not a list", file({ "forge-learn-progress": '{"completedExercises":[],"visitedSubsections":3}' })],
    ["a corrupt store", file({ "forge-srs": "{" })],
  ])("rejects %s", (_, text) => {
    expect(() => parseBackup(text)).toThrow();
  });
});

describe("importProgress", () => {
  it("replaces progress after backing up what was there", () => {
    localStorage.setItem("forge-data", scores("old"));
    localStorage.setItem("forge-notes", "{}");
    importProgress(file({ "forge-data": scores("new") }));
    expect(localStorage.getItem("forge-data")).toBe(scores("new"));
    expect(localStorage.getItem("forge-notes")).toBeNull();
    const backup = localStorage.getItem(PRE_IMPORT_BACKUP_KEY);
    expect(parseBackup(backup)["forge-data"]).toBe(scores("old"));
  });

  it("keeps finished exercises from a file that has no lesson visits", () => {
    importProgress(file({ "forge-learn-progress": '{"completedExercises":["ex-1a-calc"]}' }));
    expect(loadProgress()).toEqual({ completedExercises: ["ex-1a-calc"], visitedSubsections: [] });
  });

  it("changes nothing when the file is invalid", () => {
    localStorage.setItem("forge-data", scores("old"));
    expect(() => importProgress("nope")).toThrow();
    expect(localStorage.getItem("forge-data")).toBe(scores("old"));
  });

  it("restores the previous progress if a write fails part way", () => {
    localStorage.setItem("forge-data", scores("old"));
    const real = localStorage.setItem.bind(localStorage);
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      if (key === "forge-notes") throw new Error("quota");
      real(key, value);
    });
    expect(() => importProgress(file({ "forge-data": scores("new"), "forge-notes": "{}" }))).toThrow();
    expect(localStorage.getItem("forge-data")).toBe(scores("old"));
    spy.mockRestore();
  });
});
