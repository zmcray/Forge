import { describe, it, expect } from "vitest";
import { resolveAtom } from "./resolveAtom";
import { COMPANIES } from "../data/companies";
import { OPERATIONS_PROFILES } from "../data/companyOperations";
import { SCENARIOS } from "../data/scenarios";
import { scenarioQuestionId } from "./questionIds";
import { LEARN_INDEX } from "../data/learnIndex";
import { CONCEPT_CARDS } from "../data/conceptCards";
import { VALUE_LEVERS } from "../data/valueLevers";
import { BRIDGE_SCENARIOS } from "../data/valueBridge";
import { PLAYBOOKS } from "../data/playbooks";
import { leverMathAtomId } from "./learnScores";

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

describe("resolveAtom for learn atoms", () => {
  const lessons = LEARN_INDEX.flatMap((s) => s.subsections);
  const atoms = [
    ...lessons.flatMap((l) =>
      l.exerciseIds.map((id) => [id, "learn-exercise", `/learn/lesson/${l.id}`]),
    ),
    ...CONCEPT_CARDS.map(({ id }) => [id, "concept", `/learn/concepts/${id}`]),
    ...VALUE_LEVERS.map(({ id }) => [id, "lever", `/learn/levers/${id}`]),
    ...VALUE_LEVERS.filter((l) => l.quantExercise).map(({ id }) => [
      leverMathAtomId(id), "lever", `/learn/levers/${id}`,
    ]),
    ...BRIDGE_SCENARIOS.map(({ id }) => [id, "bridge", `/learn/bridge/${id}`]),
    ...PLAYBOOKS.map(({ id }) => [id, "playbook", `/learn/playbooks/${id}`]),
  ];

  it("resolves every gradable learn item to its page", () => {
    for (const [id, type, link] of atoms) {
      const found = resolveAtom(id, type);
      expect(found?.link, id).toBe(link);
      expect(found.title.length, id).toBeGreaterThan(3);
    }
  });

  it("uses each atom id once, because review schedules are keyed by id alone", () => {
    expect(new Set(atoms.map(([id]) => id)).size).toBe(atoms.length);
  });

  it("returns null for content that no longer exists", () => {
    expect(resolveAtom("ex-gone", "learn-exercise")).toBeNull();
    expect(resolveAtom("sales-effectiveness-math", "lever")).toBeNull();
  });
});
