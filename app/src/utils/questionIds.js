// Scenario questions are authored without ids. Derive a stable one so their
// scores can be scheduled for review and resolved again later.
export const scenarioQuestionId = (scenarioId, index) => `${scenarioId}-q${index + 1}`;

export function withQuestionIds(company) {
  if (!company._scenarioId) return company;
  return {
    ...company,
    questions: company.questions.map((q, i) =>
      q.id ? q : { ...q, id: scenarioQuestionId(company._scenarioId, i) },
    ),
  };
}

/** Key of a question inside a case draft; falls back to its position. */
export const questionKey = (question, index) => question.id ?? `${question.type}-${index}`;
