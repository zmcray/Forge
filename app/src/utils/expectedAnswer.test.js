import { describe, expect, it } from "vitest";
import { getExpected, gradeNumeric } from "./expectedAnswer";

describe("getExpected", () => {
  it("returns the explicit key and never reads the prose answer", () => {
    const expected = { value: 7.25, unit: "$M" };
    expect(getExpected({ answer: "about 22.3%", expected })).toBe(expected);
    expect(getExpected({ answer: "about 22.3%" })).toBeNull();
    expect(getExpected({ expected: { value: "7", unit: "$M" } })).toBeNull();
    expect(getExpected(null)).toBeNull();
  });
});

describe("gradeNumeric", () => {
  it("scales dollar tolerance with the size of the answer", () => {
    expect(gradeNumeric(77.5, { value: 78, unit: "$M" }).band).toBe("exact");
    expect(gradeNumeric(0.5, { value: 1, unit: "$M" }).band).toBe("way_off");
    expect(gradeNumeric(7.25, { value: 7.25, unit: "$M" })).toEqual({ delta: 0, band: "exact" });
  });

  it("uses absolute tolerance for percent, multiples and days", () => {
    expect(gradeNumeric(17.4, { value: 16.9, unit: "%" }).band).toBe("exact");
    expect(gradeNumeric(3.4, { value: 3, unit: "x" }).band).toBe("close");
    expect(gradeNumeric(70, { value: 51.5, unit: "days" }).band).toBe("way_off");
  });

  it("treats anything inside a range as exact and measures from its edge", () => {
    const expected = { value: 6.65, unit: "$M", range: [5.7, 7.6] };
    expect(gradeNumeric(5.7, expected)).toEqual({ delta: 0, band: "exact" });
    expect(gradeNumeric(8.6, expected).delta).toBeCloseTo(1);
  });

  it("honours custom bands", () => {
    const expected = { value: 8.04, unit: "$", bands: { exact: 0.05, close: 0.25, off: 1 } };
    expect(gradeNumeric(8.2, expected).band).toBe("close");
  });
});
