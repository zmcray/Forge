/**
 * Arithmetic for the add-back rulings exercise. All amounts are $M.
 *
 * Items on the seller's schedule are accepted, rejected or resized. Items the
 * seller left off (`offSchedule`) are either left alone or deducted.
 */
import { formatCurrency } from "./format.js";

/** Work in whole $K so sums of tenths compare exactly. */
const toK = (value) => Math.round(value * 1000) / 1000;
const sum = (values) => toK(values.reduce((total, value) => total + value, 0));

/** One decimal, or up to three when the figure needs them: "$2.0M", "$0.125M". */
export function formatMoney(value, { signed = false } = {}) {
  const exact = toK(value);
  const decimals = [1, 2].find((d) => Number(exact.toFixed(d)) === exact) ?? 3;
  return formatCurrency(exact, { decimals, signed });
}

/** Why a typed amount cannot stand as a ruling, or null when it can. */
export function amountError(item, amount, reported) {
  if (!item.offSchedule) {
    return amount >= 0 && amount <= item.claimed
      ? null
      : `Enter an amount in $M from 0 to the ${formatMoney(item.claimed)} claimed.`;
  }
  const size = Math.abs(amount);
  return size > 0 && size <= reported ? null : "Enter the deduction in $M. $50K is 0.05.";
}

/** The EBITDA adjustment a ruling makes, or null while it is incomplete. */
export function amountFor(item, entry) {
  if (entry?.ruling === "accept") return item.claimed;
  if (entry?.ruling === "reject") return 0;
  if (entry?.ruling !== "resize" || !Number.isFinite(entry.amount)) return null;
  return toK(item.offSchedule ? -Math.abs(entry.amount) : entry.amount);
}

function ruledAmount(schedule, item, entry) {
  const amount = amountFor(item, entry);
  if (amount === null) return null;
  return entry.ruling === "resize" && amountError(item, amount, schedule.reported) ? null : amount;
}

/** The running bridge. Unruled items add nothing to `yours`. */
export function bridgeSchedule(schedule, rulings) {
  const { items, reported } = schedule;
  const amounts = items.map((item) => ruledAmount(schedule, item, rulings[item.id]));
  const ruled = amounts.filter((amount) => amount !== null).length;
  return {
    reported,
    seller: sum([reported, ...items.map((item) => item.claimed)]),
    yours: sum([reported, ...amounts.map((amount) => amount ?? 0)]),
    amounts,
    ruled,
    ready: ruled === items.length,
  };
}

/** Signed dollars wrong: above zero overstates EBITDA, below zero understates it. */
function errorOf(item, amount) {
  const [low, high] = item.range ?? [item.supported, item.supported];
  return amount >= low && amount <= high ? 0 : toK(amount - item.supported);
}

const grossError = (items, amountOf) => sum(items.map((item) => Math.abs(errorOf(item, amountOf(item)))));

/**
 * The scoring rule. Errors are added up in dollars without netting, then
 * divided by the dollars wrong under the better of two blanket answers: accept
 * the seller's whole schedule, or strike it all. So 1 means no better than not
 * reading the evidence, and a $1M mistake costs ten times a $100K one.
 */
const SCORE_LIMITS = [[0.1, 5], [0.25, 4], [0.5, 3]];

function scoreFor(errorShare) {
  const met = SCORE_LIMITS.find(([limit]) => errorShare <= limit);
  if (met) return met[1];
  return errorShare < 1 ? 2 : 1;
}

export function gradeSchedule(schedule, rulings) {
  const { items, multiple } = schedule;
  const { reported, seller, yours, amounts } = bridgeSchedule(schedule, rulings);
  const rows = items.map((item, i) => {
    const amount = amounts[i] ?? 0;
    const error = errorOf(item, amount);
    const verdict = error === 0 ? "right" : error > 0 ? "over" : "under";
    return { item, entry: rulings[item.id] ?? null, amount, error, verdict };
  });
  const errors = rows.map((row) => row.error);
  const over = sum(errors.filter((e) => e > 0));
  const under = Math.abs(sum(errors.filter((e) => e < 0)));
  const blanket = Math.min(grossError(items, (i) => i.claimed), grossError(items, () => 0));
  const errorShare = toK((over + under) / blanket);
  return {
    rows,
    reported,
    seller,
    yours,
    supported: sum([reported, ...items.map((item) => item.supported)]),
    multiple,
    over,
    under,
    net: toK(over - under),
    blanket,
    errorShare,
    score: scoreFor(errorShare),
  };
}

/** Feedback in the shape the progress screens show, biggest miss first. */
export function buildFeedback({ rows, multiple }) {
  const misses = rows
    .filter((row) => row.verdict !== "right")
    .sort((a, b) => Math.abs(b.error) - Math.abs(a.error));
  return {
    strengths: rows
      .filter((row) => row.verdict === "right")
      .map(({ item, amount }) => `${item.title}: right at ${formatMoney(amount, { signed: true })}.`),
    gaps: misses.map(({ item, error }) => {
      const size = Math.abs(error);
      const direction = error > 0 ? "too much" : "too little";
      return `${item.title}: ${formatMoney(size)} ${direction}, worth ${formatMoney(size * multiple)} of price.`;
    }),
    suggestion: misses[0]?.item.lesson
      ?? "Every ruling held. Try a harder company, or say each reason out loud as you would to a seller.",
  };
}

const RULING_WORDS = { accept: "accept", reject: "reject", resize: "resize" };
const OFF_SCHEDULE_WORDS = { accept: "no adjustment", resize: "deduct" };

export const rulingWord = (item, ruling) =>
  (item.offSchedule ? OFF_SCHEDULE_WORDS : RULING_WORDS)[ruling] ?? "not ruled";

/** The rulings as text, one per line, for the score history. */
export function answerText(schedule, rulings) {
  return schedule.items
    .map((item) => {
      const entry = rulings[item.id];
      const amount = formatMoney(amountFor(item, entry) ?? 0, { signed: true });
      const reason = entry?.reason ? ` (${entry.reason})` : "";
      return `${item.title}: ${rulingWord(item, entry?.ruling)}, ${amount}${reason}`;
    })
    .join("\n");
}
