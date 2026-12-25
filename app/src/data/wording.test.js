import { describe, expect, it } from "vitest";

const modules = import.meta.glob(["./*.js", "!./*.test.js"], { eager: true });

function strings(value, path) {
  if (typeof value === "string") return [[path, value]];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => strings(child, `${path}.${key}`));
}

describe("text learners read", () => {
  it("has no dashes standing in for punctuation", () => {
    const found = Object.entries(modules).flatMap(([file, exports]) => strings(exports, file));
    expect(found.length).toBeGreaterThan(1000);
    expect(found.filter(([, text]) => /\u2014|(^|[^-])--([^-]|$)/.test(text))).toEqual([]);
  });
});
