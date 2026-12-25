import { skillStanding } from "../../utils/scoreMath";

const STRONG = 4;

const asks = (company, type) => company.questions.some((q) => q.type === type);

/** Question type with the lowest recent average that at least one case can train. */
export function weakestType(scoresByType, companies) {
  return Object.entries(scoresByType)
    .filter(([type, scores]) => scores.length > 0 && companies.some((c) => asks(c, type)))
    .map(([type, scores]) => ({ type, avg: skillStanding(scores).recent }))
    .reduce((low, next) => (!low || next.avg < low.avg ? next : low), null);
}

/**
 * The case to practise next: one that trains the weakest type (unattempted
 * first), else any unattempted case. Easiest first within a tie.
 * Returns { company, weakest: { type, avg } | null, unattempted } or null.
 */
export function recommendNextCase({ companies, currentId, attemptedIds, scoresByType }) {
  const others = companies
    .filter((c) => c.id !== currentId)
    .sort((a, b) => a.difficulty - b.difficulty);
  if (others.length === 0) return null;

  const isNew = (c) => !attemptedIds.has(c.id);
  const low = weakestType(scoresByType, others);
  const weakest = low && low.avg < STRONG ? low : null;
  const training = weakest ? others.filter((c) => asks(c, weakest.type)) : [];
  if (training.length > 0) {
    const company = training.find(isNew) ?? training[0];
    return { company, weakest, unattempted: isNew(company) };
  }
  const company = others.find(isNew) ?? others[0];
  return { company, weakest: null, unattempted: isNew(company) };
}
