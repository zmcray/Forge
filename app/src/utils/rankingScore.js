/**
 * Deterministic opportunity-ranking grading. No LLM involved: the "right
 * answer" is computable from the aiOpportunities data, so grading stays
 * instant, free, and reproducible.
 *
 * Rubric (documented in docs/plans/2026-07-05-003-feat-stage2-consulting-wedge.md):
 * - value(process) = midpoint(ebitdaImpactRange) * feasibilityWeight
 * - ideal top 3 = values sorted desc; ties break by higher feasibility weight,
 *   then process id alphabetically (stable across runs).
 * - score = clamp(1 + overlapWithIdeal + (userNo1 === idealNo1 ? 1 : 0), 1, 5)
 */

import { formatCurrency } from "./format.js";

export const FEASIBILITY_WEIGHTS = { high: 1.0, medium: 0.7, low: 0.4 };

const weightOf = (opp) => FEASIBILITY_WEIGHTS[opp.feasibility] ?? 0;

// Rounded so float noise cannot decide a tie the rubric settles by feasibility.
const round = (n) => Math.round(n * 1e6) / 1e6;

export function impactMidpoint(opp) {
  return round((opp.ebitdaImpactRange.low + opp.ebitdaImpactRange.high) / 2);
}

/** Weighted expected EBITDA impact of one opportunity ($M midpoint x feasibility). */
export function opportunityValue(opp) {
  return round(impactMidpoint(opp) * weightOf(opp));
}

/**
 * Ideal top 3 process ids for a company's aiOpportunities map, best first.
 * Returns fewer than 3 only if fewer than 3 opportunities exist.
 */
export function computeIdealTop3(aiOpportunities) {
  return Object.entries(aiOpportunities)
    .map(([id, opp]) => ({ id, value: opportunityValue(opp), weight: weightOf(opp) }))
    .sort((a, b) => b.value - a.value || b.weight - a.weight || a.id.localeCompare(b.id))
    .slice(0, 3)
    .map((entry) => entry.id);
}

/** 1-5 score for a user's ranked top 3 against the ideal top 3. */
export function scoreRanking(userIds, idealIds) {
  const overlap = userIds.filter((id) => idealIds.includes(id)).length;
  const firstPickBonus = userIds[0] === idealIds[0] ? 1 : 0;
  return Math.min(5, Math.max(1, 1 + overlap + firstPickBonus));
}

/**
 * Full grade payload for the reveal UI: score plus which picks matched, which
 * ideal picks were missed, and whether the user's #1 was the ideal #1.
 */
export function gradeRanking(userIds, aiOpportunities) {
  const ideal = computeIdealTop3(aiOpportunities);
  return {
    ideal,
    score: scoreRanking(userIds, ideal),
    matched: ideal.filter((id) => userIds.includes(id)),
    missed: ideal.filter((id) => !userIds.includes(id)),
    firstPickCorrect: userIds[0] === ideal[0],
  };
}

/** The arithmetic behind each ranked id, in rank order. */
export function rankingRows(ids, aiOpportunities) {
  return ids.map((id, i) => {
    const opp = aiOpportunities[id];
    return {
      id,
      rank: i + 1,
      midpoint: impactMidpoint(opp),
      feasibility: opp.feasibility,
      weight: weightOf(opp),
      value: opportunityValue(opp),
    };
  });
}

/** The one way an EBITDA impact is written, so a figure reads the same everywhere. */
export const formatImpact = (n) => formatCurrency(round(n), { decimals: 2 });

function lossReason(pick, winner) {
  const feasibility = `(${winner.feasibility} vs ${pick.feasibility} feasibility)`;
  if (winner.value === pick.value) {
    return winner.weight > pick.weight
      ? `they tie on weighted value and the tie goes to higher feasibility ${feasibility}`
      : "they tie on weighted value and feasibility, so the order is alphabetical";
  }
  if (winner.midpoint <= pick.midpoint) return `it is easier to deliver ${feasibility}`;
  if (winner.weight < pick.weight) {
    return `a bigger ${formatImpact(winner.midpoint)} midpoint outweighs harder delivery ${feasibility}`;
  }
  return `of its bigger ${formatImpact(winner.midpoint)} midpoint against ${formatImpact(pick.midpoint)}`;
}

/**
 * One sentence for each wrong pick, pairing it (in the user's order) with the
 * model pick it displaced (in model order).
 */
export function explainSwaps(userIds, aiOpportunities, nameOf) {
  const ideal = computeIdealTop3(aiOpportunities);
  const wrong = userIds.filter((id) => !ideal.includes(id));
  const missed = ideal.filter((id) => !userIds.includes(id));
  return wrong.slice(0, missed.length).map((pickId, i) => {
    const winnerId = missed[i];
    const [pick, winner] = rankingRows([pickId, winnerId], aiOpportunities);
    return {
      pickId,
      winnerId,
      text: `${nameOf(pickId)} (${formatImpact(pick.value)} weighted) lost to ${nameOf(winnerId)} (${formatImpact(winner.value)}) because ${lossReason(pick, winner)}.`,
    };
  });
}

/** Impact columns: thirds of the spread between a company's smallest and largest midpoint. */
export function bandScale(midpoints) {
  const min = Math.min(...midpoints);
  const step = (Math.max(...midpoints) - min) / 3;
  return {
    edges: [0, 1, 2, 3].map((i) => min + step * i),
    bandOf: (mid) => (step > 0 ? Math.min(2, Math.floor(round((mid - min) / step))) : 1),
  };
}
