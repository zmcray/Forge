// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { OPERATIONS_PROFILES } from "../../data/companyOperations";
import { computeIdealTop3, impactMidpoint } from "../../utils/rankingScore";
import OpportunityMatrix from "./OpportunityMatrix";
import RankingComparison from "./RankingComparison";

const FIGURE = /\$\d+\.\d\dM/;
const groupBy = (rows, keyOf) =>
  rows.reduce((map, row) => map.set(keyOf(row), [...(map.get(keyOf(row)) ?? []), row]), new Map());

describe.each(Object.entries(OPERATIONS_PROFILES))("%s impact figures", (_, profile) => {
  const { operations, aiOpportunities } = profile;
  const nameOf = (id) => operations.find((op) => op.id === id).name;
  const entries = (container) =>
    [...container.querySelectorAll("p.font-medium")].map((p) => ({
      name: p.textContent,
      figure: p.nextElementSibling.textContent.match(FIGURE)[0],
    }));

  it("reads the same in the ranking and the grid", () => {
    const grid = entries(render(<OpportunityMatrix {...{ operations, aiOpportunities }} />).container);
    const picks = Object.keys(aiOpportunities).slice(0, 3);
    const ranking = entries(render(<RankingComparison {...{ picks, aiOpportunities, nameOf }} />).container);
    expect(ranking).toHaveLength(3 + computeIdealTop3(aiOpportunities).length);
    for (const row of ranking) expect(grid).toContainEqual(row);
  });

  it("lists high impact first within each feasibility level", () => {
    const { container } = render(<OpportunityMatrix {...{ operations, aiOpportunities }} />);
    const byLevel = groupBy(entries(container), ({ name }) => {
      const { id } = operations.find((op) => op.name === name);
      return aiOpportunities[id].feasibility;
    });
    for (const rows of byLevel.values()) {
      const mids = rows.map(({ name }) => impactMidpoint(aiOpportunities[operations.find((op) => op.name === name).id]));
      expect(mids).toEqual([...mids].sort((a, b) => b - a));
    }
  });
});
