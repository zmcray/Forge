/**
 * The investment committee memo as data: its sections, its limits, the checks
 * run before it is submitted, and its text form. Shared by the screen and
 * /api/memo, so imports need the .js extension (plain Node loads this file).
 */
import { formatValue } from "./format.js";
import { isRecord } from "./normalizeRecordMap.js";

export const RECOMMENDATIONS = {
  proceed: "Proceed at the asking price",
  lower: "Proceed at a lower price",
  pass: "Pass",
};

/** Word limits add up to 460, which prints on one page. */
export const MEMO_SECTIONS = [
  {
    key: "price",
    title: "Price rationale",
    prompt:
      "Which EBITDA did you price, what did you leave out of it, and why this multiple?",
    maxWords: 60,
  },
  {
    key: "business",
    title: "Business and why now",
    prompt: "What it does, what it earns, and why it is for sale today.",
    maxWords: 70,
  },
  {
    key: "thesis",
    title: "Thesis",
    prompt: "What has to be true for this price to work?",
    maxWords: 100,
  },
  {
    key: "risks",
    title: "Key risks and mitigants",
    prompt:
      "The two or three that could lose money, sized, each with what you would do about it.",
    maxWords: 110,
  },
  {
    key: "diligence",
    title: "What diligence must confirm",
    prompt:
      "The documents or tests that settle the open questions, most important first.",
    maxWords: 70,
  },
  {
    key: "change",
    title: "What would change your mind",
    prompt: "The specific finding or price that flips your call.",
    maxWords: 50,
  },
];

export const MIN_SECTION_WORDS = 8;
export const MAX_SECTION_CHARS = 1500;

/** Largest believable price for this market, in $M and turns. Above it the entry is in $K. */
export const PRICE_LIMITS = { ebitda: 100, multiple: 100, ev: 1000 };
export const isPriceAmount = (key, value) =>
  Number.isFinite(value) && value > 0 && value <= PRICE_LIMITS[key];

export const countWords = (text) => text.trim().split(/\s+/).filter(Boolean).length;

const amount = (value) => (Number.isFinite(value) ? value : null);

/** Any stored or partial value as a complete memo. */
export function normalizeMemo(raw) {
  const memo = isRecord(raw) ? raw : {};
  const sections = isRecord(memo.sections) ? memo.sections : {};
  return {
    recommendation: Object.hasOwn(RECOMMENDATIONS, memo.recommendation ?? "")
      ? memo.recommendation
      : null,
    ebitda: amount(memo.ebitda),
    multiple: amount(memo.multiple),
    ev: amount(memo.ev),
    sections: Object.fromEntries(
      MEMO_SECTIONS.map(({ key }) => [
        key,
        typeof sections[key] === "string" ? sections[key] : "",
      ]),
    ),
  };
}

export const isMemoStarted = (memo) =>
  Boolean(memo.recommendation) ||
  priceParts(memo).some((part) => part !== null) ||
  Object.values(memo.sections).some((text) => text.trim());

const priceParts = ({ ebitda, multiple, ev }) => [ebitda, multiple, ev];
export const hasPrice = (memo) => priceParts(memo).every((part) => part !== null);

/** One decimal, half up: 7 x 4.65 is 32.549... in floats and reads 32.6. */
export const roundMoney = (value) => Math.round(value * 10 + 1e-6) / 10;

/**
 * Does multiple x EBITDA equal the enterprise value? People round both to one
 * decimal, so the slack is half a tenth of a turn plus half a tenth of $1M.
 * Null until all three numbers are there.
 */
export function tieOut(memo) {
  if (!hasPrice(memo)) return null;
  const product = memo.multiple * memo.ebitda;
  const slack = 0.05 * Math.abs(memo.ebitda) + 0.05 + 1e-9;
  return { product, ties: Math.abs(product - memo.ev) <= slack };
}

function priceProblem(memo, askingPrice) {
  const given = priceParts(memo).filter((part) => part !== null);
  if (memo.recommendation === "pass" && given.length === 0) return null;
  if (given.length < 3) return "Enter the EBITDA, the multiple and the enterprise value.";
  if (given.some((part) => part <= 0))
    return "EBITDA, multiple and enterprise value must be above zero.";
  if (!isPriceAmount("multiple", memo.multiple))
    return `Enter the multiple in turns of EBITDA, such as 5.5. The most this form takes is ${PRICE_LIMITS.multiple}x.`;
  if (!isPriceAmount("ebitda", memo.ebitda) || !isPriceAmount("ev", memo.ev))
    return "Enter EBITDA and enterprise value in $M, not $K. $5,500K is 5.5.";
  const { product, ties } = tieOut(memo);
  if (!ties) {
    return `The price does not tie: ${formatValue(memo.multiple, "x")} times ${formatValue(memo.ebitda, "$M")} is ${formatValue(roundMoney(product), "$M")}, not ${formatValue(memo.ev, "$M")}.`;
  }
  const ask = formatValue(askingPrice, "$M");
  if (memo.recommendation === "lower" && memo.ev >= askingPrice) {
    return `You chose a lower price, but your enterprise value is not below the ${ask} ask.`;
  }
  // A tenth of slack, because the ask itself is shown rounded.
  if (memo.recommendation === "proceed" && memo.ev < askingPrice - 0.1 - 1e-9) {
    return `Your enterprise value is below the ${ask} ask. Match it, or choose "${RECOMMENDATIONS.lower}".`;
  }
  return null;
}

function sectionProblem({ title, maxWords }, text) {
  const words = countWords(text);
  if (words < MIN_SECTION_WORDS)
    return `${title}: write at least ${MIN_SECTION_WORDS} words.`;
  if (words > maxWords)
    return `${title}: ${words - maxWords} over the ${maxWords} word limit.`;
  if (text.length > MAX_SECTION_CHARS)
    return `${title}: over ${MAX_SECTION_CHARS} characters.`;
  return null;
}

/**
 * What stops the memo from being submitted: `[{ field, message }]`, in reading
 * order. `unreadable` labels a price field holding text that is not a number: the
 * memo has it as blank, which a pass would otherwise allow.
 */
export function memoProblems(memo, askingPrice, unreadable) {
  const found = [
    {
      field: "recommendation",
      message: memo.recommendation ? null : "Choose a recommendation.",
    },
    {
      field: "numbers",
      message: unreadable
        ? `${unreadable}: enter one number, not text or a range.`
        : priceProblem(memo, askingPrice),
    },
    ...MEMO_SECTIONS.map((section) => ({
      field: section.key,
      message: sectionProblem(section, memo.sections[section.key]),
    })),
  ];
  return found.filter((problem) => problem.message);
}

/** "$15.0M enterprise value, 5.0x $3.0M EBITDA", or a plain line when a pass names no price. */
export function priceLine(memo) {
  if (!hasPrice(memo)) return "No price given";
  const { ebitda, multiple, ev } = memo;
  return `${formatValue(ev, "$M")} enterprise value, ${formatValue(multiple, "x")} ${formatValue(ebitda, "$M")} EBITDA`;
}

/** The label a price carries: on a pass it is where you would look again. */
export const priceLabel = (memo) =>
  memo.recommendation === "pass" ? "Would look again at" : "Price";

/** The memo without a title, as Markdown. This is also what the grader reads. */
export function memoBody(memo) {
  return [
    `**Recommendation:** ${RECOMMENDATIONS[memo.recommendation] ?? "None"}  `,
    `**${priceLabel(memo)}:** ${priceLine(memo)}`,
    ...MEMO_SECTIONS.flatMap(({ key, title }) => [
      "",
      `## ${title}`,
      "",
      memo.sections[key].trim(),
    ]),
  ].join("\n");
}

export const memoToMarkdown = (company, memo) =>
  `# Investment committee memo: ${company.name}\n\n${memoBody(memo)}\n`;

/** For the answer history, which shows plain text. */
export const memoToPlainText = (memo) =>
  memoBody(memo)
    .replace(/^## /gm, "")
    .replace(/\*\*| {2}$/gm, "");

const PRINT_LINE_CHARS = 110;
const COMFORTABLE_LINES = 34;

/** Long enough, counting its line breaks, to need the smaller print size for one page. */
export const isDenseMemo = (memo) =>
  Object.values(memo.sections)
    .flatMap((text) => text.trim().split("\n"))
    .reduce((lines, text) => lines + Math.max(1, Math.ceil(text.length / PRINT_LINE_CHARS)), 0) >
  COMFORTABLE_LINES;
