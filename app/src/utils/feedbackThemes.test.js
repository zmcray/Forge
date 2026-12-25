import { describe, it, expect } from "vitest";
import { countWithGaps, recurringGaps } from "./feedbackThemes";

const entry = (...gaps) => ({ feedback: { strengths: [], gaps, suggestion: "" } });

describe("recurringGaps", () => {
  it("groups differently worded gaps and lists the newest first", () => {
    const log = [
      entry("Did not mention the 28% customer concentration."),
      entry("Missed the top customer contract terms.", "No exit math."),
      entry("Ignored concentration risk."),
    ];
    const [first] = recurringGaps(log);
    expect(first).toEqual({
      theme: "Customer concentration",
      count: 3,
      examples: ["Ignored concentration risk.", "Missed the top customer contract terms."],
    });
  });

  it("counts an answer once however many of its gaps match", () => {
    expect(recurringGaps([entry("Concentration ignored.", "Top customer ignored.")])).toEqual([]);
  });

  it("tolerates missing or malformed feedback", () => {
    const log = [{}, { feedback: null }, { feedback: { gaps: "nope" } }, { feedback: { gaps: [null, 3] } }];
    expect(recurringGaps(log)).toEqual([]);
    expect(countWithGaps(log)).toBe(0);
  });
});
