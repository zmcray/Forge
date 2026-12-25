/**
 * Resolve the atoms that come from cases (company questions, scenario
 * questions, generated companies, consult stages). Depends only on data already
 * in the entry bundle, so the review pill can use it; learn atoms are resolved
 * by resolveAtom.js, which is kept behind a lazy boundary.
 */
import { DEAL_EXERCISES, dealAtomId, dealExercise } from "../data/dealExercises";
import { COMPANIES } from "../data/companies";
import { SCENARIOS } from "../data/scenarios";
import { mergeScenario } from "./scenarios";
import { withQuestionIds } from "./questionIds";
import { loadGeneratedCompanies } from "./generatedCompanies";

const CONSULT_STAGES = {
  "process-decomposition": { prefix: "stage2-decompose-", title: "operations decomposition" },
  "opportunity-ranking": { prefix: "stage2-rank-", title: "AI opportunity ranking" },
};

export const isCaseAtomType = (type) =>
  type === "company-question" || type in CONSULT_STAGES || DEAL_EXERCISES.some((e) => e.type === type);

function* practiceCompanies() {
  yield* COMPANIES;
  yield* loadGeneratedCompanies();
  for (const scenario of SCENARIOS) {
    const base = COMPANIES.find((c) => c.id === scenario.companyId);
    if (base) yield withQuestionIds(mergeScenario(base, scenario));
  }
}

export function resolveCaseAtom(atomId, atomType) {
  if (atomType === "company-question") {
    for (const company of practiceCompanies()) {
      const question = (company.questions || []).find((q) => q.id === atomId);
      if (question) return { kind: atomType, title: question.q, company, question };
    }
    return null;
  }

  const exercise = dealExercise(atomType);
  if (exercise) {
    const target = COMPANIES.find((c) => dealAtomId(atomType, c.id) === atomId);
    return target ? {
      kind: atomType,
      title: `${target.name}: ${exercise.title}`,
      link: `${exercise.path}/${target.id}`,
      linkLabel: "Open the exercise",
    } : null;
  }

  const stage = CONSULT_STAGES[atomType];
  if (!stage) return null;
  const company = COMPANIES.find((c) => `${stage.prefix}${c.id}` === atomId);
  if (!company) return null;
  return {
    kind: atomType,
    title: `${company.name}: ${stage.title}`,
    link: `/consult/${company.id}`,
    linkLabel: "Open in Consult",
  };
}
