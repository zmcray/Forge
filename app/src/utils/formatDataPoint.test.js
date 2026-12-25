import { describe, expect, it } from "vitest";
import { formatDataPoint } from "./format";

describe("formatDataPoint", () => {
  it.each([
    [0.4, "incomeStatement.addBacks.ownerPerks", "$0.4M"],
    [4.15, "keyMetrics.adjustedEbitda", "$4.15M"],
    [-2.2, "cashFlow.changeWc", "-$2.2M"],
    [0, "balanceSheet.goodwill", "$0.0M"],
    [[28.1, 32.5], "incomeStatement.revenue", "$32.5M"],
    [16.9, "keyMetrics.adjustedEbitdaMargin", "16.9%"],
    [-8.6, "keyMetrics.revenueGrowth", "-8.6%"],
    [35, "keyMetrics.recurringRevenuePct", "35%"],
    [22, "keyMetrics.customerConcentration", "22%"],
    [127, "keyMetrics.employeeCount", "127"],
    [0.256, "keyMetrics.avgRevenuePerEmployee", "$256K"],
    [null, "revenue", "N/A"],
  ])("formats %s at %s as %s", (value, path, text) => {
    expect(formatDataPoint(value, path)).toBe(text);
  });
});
