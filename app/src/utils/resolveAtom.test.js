import { describe, it, expect } from "vitest";
import { resolveAtom } from "./resolveAtom";
import { COMPANIES } from "../data/companies";
import { OPERATIONS_PROFILES } from "../data/companyOperations";
import { SCENARIOS } from "../data/scenarios";
import { scenarioQuestionId } from "./questionIds";

describe("resolveAtom for case atoms", () => {
  it("resolves both consult stages for every company with an operations profile", () => {
    for (const company of COMPANIES.filter((c) => OPERATIONS_PROFILES[c.id])) {
      for (const [prefix, type] of [
        ["stage2-decompose-", "process-decomposition"],
        ["stage2-rank-", "opportunity-ranking"],
      ]) {
        expect(resolveAtom(`${prefix}${company.id}`, type)?.link).toBe(`/consult/${company.id}`);
      }
    }
  });

  it("resolves every scenario question against the merged company", () => {
    for (const scenario of SCENARIOS) {
      scenario.questions.forEach((question, i) => {
        const found = resolveAtom(scenarioQuestionId(scenario.id, i), "company-question");
        expect(found.question.q).toBe(question.q);
        expect(found.company._scenarioId).toBe(scenario.id);
      });
    }
  });
});
