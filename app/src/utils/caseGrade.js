/** How a written case answer is sent to the grader, and how its grade is recorded. */
import { buildGradeRef } from "./buildCompanyContext";

export const caseAtom = (question) => ({
  atomId: question.id ?? null,
  atomType: question.id ? "company-question" : null,
});

export const casePayload = ({ question, company, companyContext, userAnswer }) => ({
  userAnswer,
  modelAnswer: question.answer,
  questionText: question.q,
  questionType: question.type,
  companyContext: companyContext || "",
  ...buildGradeRef(company),
});

/** The third argument of onScore for an AI grade of `committed`. */
export const caseGradeMeta = (question, grade, committed) => ({
  ...caseAtom(question),
  delta: null,
  unit: null,
  aiScore: grade.score,
  feedback: {
    strengths: grade.strengths ?? [],
    gaps: grade.gaps ?? [],
    suggestion: grade.suggestion ?? "",
  },
  answer: committed.committedText,
  retry: Boolean(committed.retry),
});
