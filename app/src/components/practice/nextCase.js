const asks = (company, type) => company.questions.some((q) => q.type === type);

/**
 * The case to practise next: one that trains the weakest skill (unattempted
 * first), else any unattempted case. Easiest first within a tie.
 * `weakSpots`: scoreMath.weakSkills, weakest first, or null when nothing is weak.
 * Returns { company, weakest: { type, avg } | null, unattempted } or null.
 */
export function recommendNextCase({ companies, currentId, attemptedIds, weakSpots }) {
  const others = companies
    .filter((c) => c.id !== currentId)
    .sort((a, b) => a.difficulty - b.difficulty);
  if (others.length === 0) return null;

  const isNew = (c) => !attemptedIds.has(c.id);
  const weakest = weakSpots?.find(({ type }) => others.some((c) => asks(c, type))) ?? null;
  const training = weakest ? others.filter((c) => asks(c, weakest.type)) : [];
  if (training.length > 0) {
    const company = training.find(isNew) ?? training[0];
    return { company, weakest, unattempted: isNew(company) };
  }
  const company = others.find(isNew) ?? others[0];
  return { company, weakest: null, unattempted: isNew(company) };
}
