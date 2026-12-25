import { expect, it } from "vitest";
import { COMPANIES } from "./companies";
import { dealBridge } from "./dealBridge";
import { LBO_CASES } from "./lboCases";
import { memoCase } from "./memoCases";
import { STAGES } from "../utils/lboLines";

// Each term is explained where a learner first meets it in that exercise.
const lineNote = (id) => STAGES.flatMap((s) => s.lines).find((line) => line.id === id).note;

it.each([
  ["MOIC", lineNote("moic"), /times your money/],
  ["IRR", lineNote("irr"), /yearly return/],
  ["retainage", LBO_CASES["ironclad-construction"].setup, /Retainage, the part of each bill/],
  ["surety, LBO", LBO_CASES["ironclad-construction"].setup, /Surety companies, which guarantee/],
  ["surety, memo", memoCase("ironclad-construction").otherCall, /surety \(/],
  ["surety, closing note", dealBridge("ironclad-construction"), /surety \(/],
  ["DSO", memoCase("coastal-foods").covers.diligence.join(" "), /DSO \(days sales outstanding/],
  ["working capital peg", memoCase("coastal-foods").covers.risks.join(" "), /working capital peg \(/],
])("explains %s", (_, text, meaning) => {
  expect(text).toMatch(meaning);
});

it("says that a full buyout of TrueNorth is a simplification", () => {
  expect(COMPANIES.find((c) => c.id === "truenorth-saas").context).toMatch(/majority/);
  expect(LBO_CASES["truenorth-saas"].setup).toMatch(/keep (the )?majority.*simplif/);
});
