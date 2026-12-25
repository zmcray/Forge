import { describe, it, expect } from "vitest";
import { buildSearchIndex, searchItems } from "./searchIndex";
import { LEARN_INDEX } from "../data/learnIndex";

const index = buildSearchIndex();
const search = (q) => searchItems(index, q);

describe("search index", () => {
  it("gives every item a route, and every lesson route a real lesson", () => {
    const lessons = new Set(LEARN_INDEX.flatMap((s) => s.subsections.map((sub) => `/learn/lesson/${sub.id}`)));
    for (const item of index) {
      expect(item.title).toBeTruthy();
      expect(item.route).toMatch(/^\/(practice|learn|lbo|add-backs|memo)(\/|$)/);
      if (item.route.startsWith("/learn/lesson/")) expect(lessons).toContain(item.route);
    }
  });

  it("opens the working capital lesson for DSO", () => {
    expect(search("DSO")[0]).toMatchObject({ title: "DSO", route: "/learn/lesson/s2b" });
    expect(search("dso").some((r) => r.type === "lesson")).toBe(true);
  });

  it("answers revenue bridge with the revenue quality lesson and the bridge exercises", () => {
    const results = search("revenue bridge");
    expect(results[0]).toMatchObject({ title: "Revenue Bridge", route: "/learn/lesson/s3a" });
    expect(search("bridge").some((r) => r.route.startsWith("/learn/bridge/"))).toBe(true);
  });

  it("matches words in any order and puts the case first by name", () => {
    expect(search("summit")[0].route).toBe("/practice/summit-hvac");
    expect(search("foods coastal")[0].route).toBe("/practice/coastal-foods");
  });

  it("falls back to partial matches, and to nothing for nonsense", () => {
    expect(search("ebitda zzzz").length).toBeGreaterThan(0);
    expect(search("zzzz")).toEqual([]);
  });

  it("includes generated cases", () => {
    const generated = { id: "gen-1", name: "Acme Widgets", industry: "Widgets", revenue: 20 };
    expect(searchItems(buildSearchIndex([generated]), "acme")[0].route).toBe("/practice/gen-1");
  });
});
