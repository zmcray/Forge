/**
 * Group the gaps written by the AI grader into themes that repeat. Gaps are free
 * text, so each one is matched against the topics this app teaches; a gap can
 * belong to more than one theme.
 */
const THEMES = [
  ["Customer concentration", /concentrat|top customer|largest customer|single customer/i],
  ["Key-person and transition risk", /key[- ]?(person|man)|founder|owner (risk|depend|transition|depart)|succession|transition plan/i],
  ["Quality of earnings", /add[- ]?back|quality of earnings|qoe|other income|normali[sz]|one[- ]time|adjusted ebitda/i],
  ["Putting numbers on it", /quantif|specific (number|figure|dollar)|no (number|figure|math)|dollar impact|numeric|calculat/i],
  ["Price and multiple", /multiple|valuation|purchase price|entry price|overpay/i],
  ["Leverage and debt service", /leverage|debt|covenant|dscr|interest coverage/i],
  ["Working capital and cash flow", /working capital|cash (flow|conversion)|capex|receivable|\bdso\b|\bnwc\b/i],
  ["Deal structure and protections", /earn-?out|escrow|rollover|holdback|seller note|deal structure|protection/i],
  ["Growth quality", /organic|same[- ]store|growth (driver|quality|rate)|pipeline|market share/i],
  ["Recurring revenue and contracts", /recurring|contract|retention|churn|renewal/i],
  ["Value creation plan", /value creation|100[- ]day|margin (expansion|improvement)|bolt-on|add-on|operational improvement/i],
  ["Returns and exit", /\bmoic\b|\birr\b|\bexit\b|returns? (math|analysis|target)/i],
];

const gapsOf = (entry) =>
  Array.isArray(entry.feedback?.gaps) ? entry.feedback.gaps.filter((g) => typeof g === "string" && g.trim()) : [];

/**
 * @param {Array} log scored entries, oldest first (scoreMath.answerLog)
 * @returns {Array<{ theme, count, examples }>} themes raised on 2 or more answers,
 *   most frequent first; `examples` holds the two newest gaps in full.
 */
export function recurringGaps(log) {
  const found = new Map();
  for (const entry of [...log].reverse()) {
    const gaps = gapsOf(entry);
    for (const [theme, pattern] of THEMES) {
      const hits = gaps.filter((gap) => pattern.test(gap));
      if (hits.length === 0) continue;
      const row = found.get(theme) ?? { theme, count: 0, examples: [] };
      row.count += 1; // answers, not sentences
      row.examples = [...new Set([...row.examples, ...hits])].slice(0, 2);
      found.set(theme, row);
    }
  }
  return [...found.values()].filter((row) => row.count >= 2).sort((a, b) => b.count - a.count);
}

/** How many answers carry AI feedback with at least one gap. */
export const countWithGaps = (log) => log.filter((entry) => gapsOf(entry).length > 0).length;
