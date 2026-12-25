import { describe, it, expect } from "vitest";
import {
  formatCurrency,
  formatPercent,
  formatMultiple,
  extractNumericValue,
  formatExpected,
  formatValue,
  parseNumericInput,
  formatUnit,
  formatDelta,
  getDeltaBand,
  shuffleArray,
  BAND_COLORS,
  BAND_LABELS,
} from "./format";

describe("formatCurrency", () => {
  it("formats positive values", () => {
    expect(formatCurrency(5.5)).toBe("$5.5M");
  });

  it("formats zero", () => {
    expect(formatCurrency(0)).toBe("$0.0M");
  });

  it("handles custom decimal places", () => {
    expect(formatCurrency(5.567, 2)).toBe("$5.57M");
    expect(formatCurrency(5.567, 0)).toBe("$6M");
  });

  it("returns fallback for null", () => {
    expect(formatCurrency(null)).toBe("$--");
  });

  it("returns fallback for undefined", () => {
    expect(formatCurrency(undefined)).toBe("$--");
  });

  it("returns fallback for NaN", () => {
    expect(formatCurrency(NaN)).toBe("$--");
  });

  it("renders negatives with the sign before the dollar", () => {
    expect(formatCurrency(-2.0)).toBe("-$2.0M");
    expect(formatCurrency(-12.34, 2)).toBe("-$12.34M");
  });

  it("accepts an options object with decimals", () => {
    expect(formatCurrency(5.567, { decimals: 2 })).toBe("$5.57M");
  });

  it("adds a plus sign for positives when signed", () => {
    expect(formatCurrency(2.5, { signed: true })).toBe("+$2.5M");
  });

  it("keeps negatives negative when signed", () => {
    expect(formatCurrency(-2.5, { signed: true })).toBe("-$2.5M");
  });

  it("renders zero unsigned even when signed", () => {
    expect(formatCurrency(0, { signed: true })).toBe("$0.0M");
  });
});

describe("formatPercent", () => {
  it("formats with one decimal by default", () => {
    expect(formatPercent(16.94)).toBe("16.9%");
  });

  it("formats negatives", () => {
    expect(formatPercent(-4.25)).toBe("-4.3%");
  });

  it("supports zero decimals", () => {
    expect(formatPercent(70, { decimals: 0 })).toBe("70%");
  });

  it("adds a plus sign for positives when signed", () => {
    expect(formatPercent(8.2, { signed: true })).toBe("+8.2%");
  });

  it("renders zero unsigned even when signed", () => {
    expect(formatPercent(0, { signed: true })).toBe("0.0%");
  });

  it("returns fallback for null and NaN", () => {
    expect(formatPercent(null)).toBe("--%");
    expect(formatPercent(NaN)).toBe("--%");
  });
});

describe("formatMultiple", () => {
  it("formats with one decimal by default", () => {
    expect(formatMultiple(6.5)).toBe("6.5x");
  });

  it("supports two decimals", () => {
    expect(formatMultiple(2.347, { decimals: 2 })).toBe("2.35x");
  });

  it("adds a plus sign for positives when signed", () => {
    expect(formatMultiple(0.5, { signed: true, decimals: 2 })).toBe("+0.50x");
  });

  it("formats negatives", () => {
    expect(formatMultiple(-1.2)).toBe("-1.2x");
  });

  it("returns fallback for null and NaN", () => {
    expect(formatMultiple(null)).toBe("--x");
    expect(formatMultiple(NaN)).toBe("--x");
  });
});

describe("extractNumericValue", () => {
  it("extracts percentage values", () => {
    const result = extractNumericValue("Adjusted EBITDA margin is ~16.9%");
    expect(result).toEqual({ value: 16.9, unit: "%" });
  });

  it("extracts dollar-M values", () => {
    const result = extractNumericValue("EBITDA of $5.5M");
    expect(result).toEqual({ value: 5.5, unit: "$M" });
  });

  it("extracts multiple values", () => {
    const result = extractNumericValue("Trading at 6.5x EBITDA");
    expect(result).toEqual({ value: 6.5, unit: "x" });
  });

  it("returns null for no match", () => {
    expect(extractNumericValue("No numbers here")).toBeNull();
  });

  it("extracts integer percentages", () => {
    const result = extractNumericValue("Growth of 15%");
    expect(result).toEqual({ value: 15, unit: "%" });
  });

  it("extracts negative percentages", () => {
    expect(extractNumericValue("-5%")).toEqual({ value: -5, unit: "%" });
  });

  it("extracts parenthetical negative dollar values", () => {
    expect(extractNumericValue("($5.0M)")).toEqual({ value: -5.0, unit: "$M" });
  });

  it("extracts comma-separated dollar values", () => {
    expect(extractNumericValue("$1,234.5M")).toEqual({ value: 1234.5, unit: "$M" });
  });

  it("extracts decimal-only percentages", () => {
    expect(extractNumericValue(".5%")).toEqual({ value: 0.5, unit: "%" });
  });

  it("extracts negative multiples", () => {
    expect(extractNumericValue("-3.2x")).toEqual({ value: -3.2, unit: "x" });
  });

  it("extracts parenthetical negative percentages", () => {
    expect(extractNumericValue("(12.5%)")).toEqual({ value: -12.5, unit: "%" });
  });

  it("extracts negative dollar values with dash", () => {
    expect(extractNumericValue("-$5M")).toEqual({ value: -5, unit: "$M" });
  });

  it("extracts days from working-capital answers, ignoring $M inside the formula", () => {
    expect(
      extractNumericValue(
        "DSO = ($6.8M / $48.2M) x 365 = 51.5 days. Above the 45-day benchmark, meaning slow-paying customers."
      )
    ).toEqual({ value: 51.5, unit: "days" });
  });

  it("extracts days for whole-number answers", () => {
    expect(extractNumericValue("CCC = 51.5 + 30.0 - 47.7 = 33.8 days.")).toEqual({
      value: 33.8,
      unit: "days",
    });
  });

  it("does not match hyphenated 'day' phrases", () => {
    expect(extractNumericValue("Above the 45-day benchmark.")).toBeNull();
  });
});

describe("formatUnit", () => {
  it("formats percentage unit", () => {
    expect(formatUnit("%")).toBe("%");
  });

  it("formats dollar-M unit", () => {
    expect(formatUnit("$M")).toBe("M");
  });

  it("formats multiple unit", () => {
    expect(formatUnit("x")).toBe("x");
  });

  it("formats days unit with leading space", () => {
    expect(formatUnit("days")).toBe(" days");
  });

  it("returns empty string for unknown", () => {
    expect(formatUnit("bps")).toBe("");
  });
});

describe("formatValue and formatExpected", () => {
  it.each([
    [-0.6, "$M", "-$0.6M"],
    [7.25, "$M", "$7.25M"],
    [2, "$M", "$2.0M"],
    [8.04, "$", "$8.04"],
    [16.9, "%", "16.9%"],
    [5, "x", "5.0x"],
    [51.5, "days", "51.5 days"],
  ])("formats %s %s", (value, unit, text) => {
    expect(formatValue(value, unit)).toBe(text);
  });

  it("formats a range once, with one unit", () => {
    expect(formatExpected({ value: 6.65, unit: "$M", range: [5.7, 7.6] })).toBe("$5.7 to 7.6M");
    expect(formatExpected({ value: 51.5, unit: "days" })).toBe("51.5 days");
  });
});

describe("parseNumericInput", () => {
  it.each([
    ["-0.6", -0.6],
    ["-$0.6M", -0.6],
    ["$-0.6", -0.6],
    ["(0.6)", -0.6],
    ["\u22120.6", -0.6],
    ["1,234.5", 1234.5],
    [" 16.9 % ", 16.9],
    ["51.5 days", 51.5],
    [".5x", 0.5],
    ["7.", 7],
  ])("reads %s", (text, value) => {
    expect(parseNumericInput(text)).toBe(value);
  });

  it.each(["", "-", "$", "abc", "5 to 7", "5-7", "1.2.3", "(5", "$250K"])("rejects %s", (text) => {
    expect(parseNumericInput(text)).toBeNull();
  });
});

describe("formatDelta", () => {
  it("formats positive percentage delta", () => {
    expect(formatDelta(18.5, 16.9, "%")).toBe("+1.6pp");
  });

  it("formats negative percentage delta", () => {
    expect(formatDelta(14.0, 16.9, "%")).toBe("-2.9pp");
  });

  it("formats dollar-M delta", () => {
    expect(formatDelta(6.0, 5.5, "$M")).toBe("+$0.5M");
  });

  it("formats multiple delta", () => {
    expect(formatDelta(5.0, 6.5, "x")).toBe("-1.5x");
  });

  it("formats zero delta", () => {
    expect(formatDelta(5.0, 5.0, "%")).toBe("+0.0pp");
  });

  it("formats negative dollar-M delta with correct sign placement", () => {
    expect(formatDelta(2.5, 5.5, "$M")).toBe("-$3.0M");
  });

  it("formats large negative dollar-M delta", () => {
    expect(formatDelta(1.0, 10.0, "$M")).toBe("-$9.0M");
  });

  it("formats positive days delta", () => {
    expect(formatDelta(55.0, 51.5, "days")).toBe("+3.5 days");
  });

  it("formats negative days delta", () => {
    expect(formatDelta(10.8, 51.5, "days")).toBe("-40.7 days");
  });
});

describe("getDeltaBand", () => {
  describe("percentage thresholds", () => {
    it("returns exact for < 0.5pp", () => {
      expect(getDeltaBand(0.3, "%")).toBe("exact");
    });

    it("returns close for 0.5-2pp", () => {
      expect(getDeltaBand(1.5, "%")).toBe("close");
    });

    it("returns off for 2-5pp", () => {
      expect(getDeltaBand(3.0, "%")).toBe("off");
    });

    it("returns way_off for > 5pp", () => {
      expect(getDeltaBand(7.0, "%")).toBe("way_off");
    });

    it("uses absolute value for negatives", () => {
      expect(getDeltaBand(-0.3, "%")).toBe("exact");
      expect(getDeltaBand(-3.0, "%")).toBe("off");
    });
  });

  describe("multiple (x) thresholds", () => {
    it("returns exact for < 0.2x", () => {
      expect(getDeltaBand(0.1, "x")).toBe("exact");
    });

    it("returns close for 0.2-0.5x", () => {
      expect(getDeltaBand(0.3, "x")).toBe("close");
    });

    it("returns off for 0.5-1.5x", () => {
      expect(getDeltaBand(1.0, "x")).toBe("off");
    });

    it("returns way_off for > 1.5x", () => {
      expect(getDeltaBand(2.0, "x")).toBe("way_off");
    });
  });

  describe("dollar-M thresholds", () => {
    it("returns exact for < 0.2M", () => {
      expect(getDeltaBand(0.1, "$M")).toBe("exact");
    });

    it("returns close for 0.2-1M", () => {
      expect(getDeltaBand(0.5, "$M")).toBe("close");
    });

    it("returns off for 1-3M", () => {
      expect(getDeltaBand(2.0, "$M")).toBe("off");
    });

    it("returns way_off for > 3M", () => {
      expect(getDeltaBand(5.0, "$M")).toBe("way_off");
    });
  });

  describe("days thresholds", () => {
    it("returns exact for < 2 days", () => {
      expect(getDeltaBand(1.5, "days")).toBe("exact");
    });

    it("returns close for 2-5 days", () => {
      expect(getDeltaBand(3.5, "days")).toBe("close");
    });

    it("returns off for 5-15 days", () => {
      expect(getDeltaBand(10, "days")).toBe("off");
    });

    it("returns way_off for > 15 days", () => {
      expect(getDeltaBand(40.7, "days")).toBe("way_off");
    });
  });
});

describe("BAND_COLORS and BAND_LABELS", () => {
  it("has color for all bands", () => {
    expect(BAND_COLORS.exact).toBeDefined();
    expect(BAND_COLORS.close).toBeDefined();
    expect(BAND_COLORS.off).toBeDefined();
    expect(BAND_COLORS.way_off).toBeDefined();
  });

  it("every band color is a text utility (tokens carry dark mode)", () => {
    for (const band of ["exact", "close", "off", "way_off"]) {
      expect(BAND_COLORS[band]).toMatch(/text-/);
    }
  });

  it("has label for all bands", () => {
    expect(BAND_LABELS.exact).toBe("Exact");
    expect(BAND_LABELS.close).toBe("Close");
    expect(BAND_LABELS.off).toBe("Off");
    expect(BAND_LABELS.way_off).toBe("Way Off");
  });
});

describe("shuffleArray", () => {
  it("returns a new array with same elements", () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffleArray(input);
    expect(result).toHaveLength(5);
    expect(result.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("does not mutate the original", () => {
    const input = [1, 2, 3, 4, 5];
    const copy = [...input];
    shuffleArray(input);
    expect(input).toEqual(copy);
  });

  it("handles empty array", () => {
    expect(shuffleArray([])).toEqual([]);
  });

  it("handles single element", () => {
    expect(shuffleArray([42])).toEqual([42]);
  });
});
