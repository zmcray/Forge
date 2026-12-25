import { describe, expect, it } from "vitest";
import { applyAssumptions, calculateBridge, gradeExercise } from "../utils/bridgeMath";
import { BRIDGE_SCENARIOS } from "./valueBridge";

const grade = (scenario, assumptions) => {
  const { moic, constraints } = scenario.exerciseTarget;
  return gradeExercise(
    scenario.entry,
    { ...scenario.assumptions, ...assumptions },
    moic,
    undefined,
    constraints,
  );
};
const moicOf = (scenario, assumptions) =>
  calculateBridge(scenario.entry, applyAssumptions(scenario.entry, assumptions), assumptions.holdPeriod).moic;

describe.each(BRIDGE_SCENARIOS.map((s) => [s.id, s]))("%s", (_id, scenario) => {
  const { exerciseTarget: target, assumptions, entry, exit, sliderRanges } = scenario;

  it("states the MOIC its plan case delivers", () => {
    const planMoic = calculateBridge(entry, exit, assumptions.holdPeriod).moic;
    const [stated] = target.prompt.match(/[\d.]+(?=x)/g).map(Number).filter((n) => n !== target.moic);
    expect(Math.abs(stated - planMoic)).toBeLessThanOrEqual(0.06);
    expect(moicOf(scenario, assumptions)).toBeCloseTo(planMoic, 1);
  });

  it("does not pass on the plan case, so there is something to solve", () => {
    expect(grade(scenario, {}).passed).toBe(false);
  });

  it("is solved by the route the hint describes, inside the sliders", () => {
    const result = grade(scenario, target.solution);
    expect(result.passed).toBe(true);
    expect(result.brokenConstraints).toEqual([]);
    for (const [key, value] of Object.entries(target.solution)) {
      const { min, max, step } = sliderRanges[key];
      expect(value).toBeGreaterThanOrEqual(min);
      expect(value).toBeLessThanOrEqual(max);
      const onStep = Number.isInteger((value - min) / step);
      expect(onStep || value === assumptions[key], `${key} ${value} is not reachable`).toBe(true);
    }
  });

  it("passes when the target is beaten and fails when a stated limit is broken", () => {
    const headroom = { ...target.solution, holdPeriod: assumptions.holdPeriod };
    for (const key of ["revenueCAGR", "marginExpansion", "multipleExpansion"]) {
      if (!(key in (target.constraints ?? {}))) headroom[key] = sliderRanges[key].max;
    }
    const beaten = grade(scenario, headroom);
    expect(beaten.delta).toBeGreaterThan(0.5);
    expect(beaten.passed).toBe(true);
    for (const [key, max] of Object.entries(target.constraints ?? {})) {
      const over = grade(scenario, { ...headroom, [key]: max + sliderRanges[key].step });
      expect(over.passed).toBe(false);
      expect(over.brokenConstraints.map((c) => c.key)).toEqual([key]);
    }
  });
});
