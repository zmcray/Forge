import { formatValue } from "./format";
import { getExpected } from "./expectedAnswer";
import { isRecord } from "./normalizeRecordMap";

const timeOf = (entry) => Date.parse(entry.timestamp) || 0;

/** A recorded numeric answer is the number, then any working on later lines. */
function display(question, answer) {
  const unit = getExpected(question)?.unit;
  const [first, ...work] = answer.split("\n");
  const number = Number(first);
  if (!unit || first.trim() === "" || !Number.isFinite(number)) return { number: null, text: answer };
  return { number: formatValue(number, unit), text: work.join("\n") };
}

/**
 * The learner's own latest answer to each question of a case, in case order:
 * `[{ question, number, text, score }]`. Read from the score record, so it is
 * the same whether the memo was opened from the debrief or weeks later.
 */
export function caseAnswers(company, sessions) {
  const latest = new Map();
  for (const session of sessions.filter((s) => s.companyId === company.id)) {
    const retries = Array.isArray(session.retries) ? session.retries.filter(isRecord) : [];
    for (const entry of [...session.questions, ...retries]) {
      if (typeof entry.answer !== "string" || !entry.answer.trim()) continue;
      const known = latest.get(entry.atomId);
      if (!known || timeOf(entry) >= timeOf(known)) latest.set(entry.atomId, entry);
    }
  }
  return company.questions
    .filter((question) => latest.has(question.id))
    .map((question) => {
      const { answer, score } = latest.get(question.id);
      return { question, score, ...display(question, answer) };
    });
}
