// Turns raw eval runs into the numbers the runner prints. Pure, no API.

// Claude Haiku 4.5 list price, US dollars per million tokens.
const PRICE = { input: 1, output: 5 };

export const estimateCost = ({ input, output }) =>
  (input * PRICE.input + output * PRICE.output) / 1e6;

const mean = (values) => values.reduce((total, v) => total + v, 0) / (values.length || 1);

function groupBy(items, keyOf) {
  const groups = new Map();
  for (const item of items) {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}

const inBand = ({ score, band }) => score >= band[0] && score <= band[1];

/** Strong must beat partial, and partial must beat every bad answer, on means. */
function ordering(graded, questionIds) {
  const result = { ordered: 0, total: 0, broken: [], incomplete: [] };
  for (const id of questionIds) {
    const byVariant = groupBy(
      graded.filter((r) => r.questionId === id),
      (r) => r.variant,
    );
    const score = (variant) => mean(byVariant.get(variant).map((r) => r.score));
    const bad = [...byVariant.keys()].filter((v) => v !== "strong" && v !== "partial");
    if (!byVariant.has("strong") || !byVariant.has("partial") || bad.length === 0) {
      result.incomplete.push(id);
      continue;
    }
    result.total += 1;
    if (
      score("strong") > score("partial") &&
      score("partial") > Math.max(...bad.map(score))
    ) {
      result.ordered += 1;
    } else {
      result.broken.push(id);
    }
  }
  return result;
}

export function summarize(runs) {
  const graded = runs.filter((r) => !r.error);
  const byVariant = {};
  for (const [variant, group] of groupBy(graded, (r) => r.variant)) {
    byVariant[variant] = {
      graded: group.length,
      inBand: group.filter(inBand).length,
      meanScore: mean(group.map((r) => r.score)),
    };
  }
  const spreads = [...groupBy(graded, (r) => `${r.questionId}/${r.variant}`)].map(
    ([key, group]) => {
      const scores = group.map((r) => r.score);
      return { key, spread: Math.max(...scores) - Math.min(...scores) };
    },
  );
  const tokens = {
    input: graded.reduce((t, r) => t + (r.usage?.input_tokens ?? 0), 0),
    output: graded.reduce((t, r) => t + (r.usage?.output_tokens ?? 0), 0),
  };
  return {
    graded: graded.length,
    failed: runs.length - graded.length,
    bandAgreement: graded.filter(inBand).length / (graded.length || 1),
    byVariant,
    ordering: ordering(graded, [...new Set(runs.map((r) => r.questionId))]),
    spread: {
      mean: mean(spreads.map((s) => s.spread)),
      max: Math.max(0, ...spreads.map((s) => s.spread)),
      unstable: spreads.filter((s) => s.spread > 0).map((s) => s.key),
    },
    tokens,
    costUsd: estimateCost(tokens),
  };
}
