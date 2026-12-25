/** The memo rubric, shared by the grader prompt, the self-score form and the results. */
export const MEMO_RUBRIC = [
  {
    key: "recommendation",
    title: "Recommendation is supported",
    test: "The call is clear, and the thesis, price and risks in the memo lead to it.",
    weak: "A call the memo does not argue for, or one its own risks contradict.",
    strong: "A reader could repeat the call and the reasons for it after one read.",
  },
  {
    key: "valuation",
    title: "Valuation",
    test: "The price rests on a stated EBITDA with the doubtful items dealt with, and the multiple is defended.",
    weak: "Takes the seller's EBITDA without comment, or gives a multiple with no reason.",
    strong:
      "Says what was left out of EBITDA, why the multiple fits this company, and what the price allows for.",
  },
  {
    key: "thesis",
    title: "Thesis",
    test: "States what has to be true, in terms this company's numbers can prove or break.",
    weak: "Generic growth or synergy language that fits any company.",
    strong:
      "Two or three testable claims, sized, each tied to how the deal makes money or why it cannot.",
  },
  {
    key: "risks",
    title: "Risks and mitigants",
    test: "Names the risks that could lose money here, sizes them, and pairs each with a real mitigant.",
    weak: "A list of standard risks with no size and no response.",
    strong:
      "The deciding risk comes first, in dollars or percent, with a term or action that reduces it.",
  },
  {
    key: "judgment",
    title: "Judgment on what is unknown",
    test: "Separates what is known from what is assumed, and says which finding would flip the call.",
    weak: "Diligence is a standard checklist, and nothing would change the call.",
    strong:
      "The first diligence item is the one that decides the deal, with a clear trigger to walk or to pay up.",
  },
];

const isScore = (n) => Number.isInteger(n) && n >= 1 && n <= 5;

/** The five self-scores as one, or null until every dimension is scored. */
export function overallSelfScore(scores) {
  const given = MEMO_RUBRIC.map(({ key }) => scores?.[key]);
  if (!given.every(isScore)) return null;
  return Math.round(given.reduce((sum, n) => sum + n, 0) / given.length);
}

/** A grade in the `{ strengths, gaps, suggestion }` shape every score record uses. */
export function gradeToFeedback(grade) {
  const rows = MEMO_RUBRIC.map(({ key, title }) => ({ title, ...grade.dimensions[key] }));
  const weakest = rows.reduce((low, row) => (row.score < low.score ? row : low));
  return {
    strengths: rows.filter((r) => r.score >= 4).map((r) => `${r.title}: ${r.reason}`),
    gaps: rows.filter((r) => r.score < 4).map((r) => `${r.title}: ${r.reason}`),
    suggestion: weakest.fix,
  };
}
