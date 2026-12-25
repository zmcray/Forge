/**
 * Reading Learn grades back out of the score record.
 */

/** Session bucket for Learn work, next to the company ids and "review". */
export const LEARN_SESSION_ID = "learn";

/** The Quick Math exercise of a lever is its own atom, next to the written one. */
const LEVER_MATH_SUFFIX = "-math";
export const leverMathAtomId = (leverId) => `${leverId}${LEVER_MATH_SUFFIX}`;
export const leverIdFromMathAtom = (atomId) =>
  atomId.endsWith(LEVER_MATH_SUFFIX) ? atomId.slice(0, -LEVER_MATH_SUFFIX.length) : null;

/**
 * Latest graded score per atom of one type: Map(atomId -> 1-5). Review
 * self-marks (questionType equal to the atomType) say how well something was
 * remembered, not how good the answer was, so they are left out.
 */
export function latestLearnScores(allScores, atomType) {
  const scores = new Map();
  for (const q of allScores) {
    if (q.atomId != null && q.atomType === atomType && q.type !== atomType) {
      scores.set(q.atomId, q.score);
    }
  }
  return scores;
}

/**
 * Score for a drag, tap or keyboard formula build. The formula always ends up
 * right, because a wrong pick bounces back, so the score is the number of
 * wrong picks on the way: 0 -> 5, 1 -> 4, 2 -> 3, 3 -> 2, more -> 1.
 */
export const scoreFromMisses = (misses) => Math.max(1, 5 - misses);
