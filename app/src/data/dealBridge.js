/**
 * How the paper LBO, the add-back rulings and the IC memo on one company relate.
 * Shown only in the three debriefs, never before the learner commits.
 *
 * The rule the exercises keep (checked for all nine in dealBridge.test.js), with
 * every return taken at the Quick Screen asking price:
 *   go, proceed      the LBO returns at least TARGET_FLOOR; below the hurdle, the
 *                    note says so and gives the most a hurdle buyer could pay
 *   depends, lower   the LBO misses the hurdle, and the memo stops below the ask
 *   no-go, pass      the LBO loses money
 * The most a hurdle buyer could pay sits inside the memo range, or the note says why not.
 */
import { formatMoney as money } from "../utils/addBackMath.js";
import { buildCaseModel, buildModel, maxEntryMultiple } from "../utils/lboMath.js";
import { formatMultiple, formatPercent, formatValue } from "../utils/format.js";
import { roundMoney } from "../utils/memoFormat.js";
import { buildAddBackCase, supportedEbitda } from "./addBackCases.js";
import { COMPANIES } from "./companies.js";
import { askingPrice, lboPrice, memoCase, memoNumbers } from "./memoCases.js";
import { QUICK_SCREENS } from "./quickScreen.js";

/** The low end of the 20-25% return that lesson 4H calls typical, in %. */
export const TARGET_FLOOR = 20;

const usd = (value) => formatValue(roundMoney(value), "$M");
const pct = (value) => formatPercent(value);
const x = (value) => formatMultiple(value);
const byId = (id) => COMPANIES.find((c) => c.id === id);

/** Same price and same debt dollars, on a different EBITDA. */
function returnOn(company, ebitda) {
  const { a, entry } = buildCaseModel(company);
  return buildModel({
    ...a, ebitda, entryMultiple: entry.price / ebitda, leverage: entry.debt / ebitda,
  }).exit.irr;
}

/** The hurdle price if revenue and margin stopped moving. */
function steadyPrice(company) {
  const { a } = buildCaseModel(company);
  return maxEntryMultiple(buildModel({ ...a, growth: 0, marginStep: 0 })) * a.ebitda;
}

export function dealFigures(company) {
  const memo = memoCase(company.id);
  const items = Object.fromEntries(buildAddBackCase(company).items.map((i) => [i.id, i.supported]));
  return {
    company,
    items,
    n: memoNumbers(company),
    ask: askingPrice(company).ev,
    seller: company.keyMetrics.adjustedEbitda,
    supported: supportedEbitda(company).point,
    lbo: lboPrice(company),
    memo,
    screen: QUICK_SCREENS[company.id].verdict,
  };
}

const band = ({ lbo }) =>
  `${pct(lbo.irr)}, inside the ${TARGET_FLOOR}% to ${lbo.hurdle}% that funds usually target`;

const WHY = {
  "summit-hvac": ({ memo, lbo }) =>
    `The add-backs swap the owner for a hired manager, which shows what the business could earn, while the memo pays for ${money(memo.ebitda)} until that manager is in place, and at the ask the LBO still returns ${pct(lbo.irr)}.`,
  "coastal-foods": ({ n, items }) =>
    `Both lower figures take out ${money(n.otherIncome)} of other income that will not recur, and the add-backs also credit ${money(items["supplier-savings"])} of signed supplier savings, but every version says to pay less than the ask.`,
  "precision-manufacturing": ({ n, items }) =>
    `The memo removes all ${money(n.costCuts)} of the 2025 cost cuts until they are proven, while the evidence shows only ${money(-items["open-positions"] - items["owner-replacement"])} of cost coming back, but every version says to pay less than the ask.`,
  "bright-dental": ({ n, lbo, items }) =>
    `The seller's figure holds ${money(n.otherIncome)} of other income that will not recur, and the add-backs also strike ${money(n.oneTime - items["one-time"])} of deal costs, so a deal that returns ${pct(lbo.irr)} even on the seller's figure needs a lower price.`,
  "apex-logistics": ({ company, items }) =>
    `The add-backs credit ${money(items["accident-costs"] + items["rental-trucks"])} of unusual 2025 costs that the memo leaves out, but the LBO loses money at the ask because revenue keeps falling, and the memo's range applies only if revenue holds steady, when the same LBO supports about ${usd(steadyPrice(company))}.`,
  "truenorth-saas": (f) =>
    `The add-backs charge a full year of software development and hosting, and at the ask the LBO returns ${band(f)}, so the memo proceeds, though the top of its range needs growth above the LBO's ${f.lbo.growth}%.`,
  "ironclad-construction": (f) =>
    `The add-backs take out ${money(-f.items["change-orders"])} of change orders that the client refused, and with debt limited by the surety the LBO returns ${band(f)}, so the memo proceeds but does not chase the price.`,
  "vitality-vet": ({ company, supported, ask }) => {
    const other = dealFigures(byId("bright-dental"));
    return `Striking the deal costs lifts the ask to ${x(ask / supported)} and cuts the return to ${pct(returnOn(company, supported))}, still enough to proceed, while the same test at BrightSmile gives ${x(other.ask / other.supported)} and ${pct(returnOn(other.company, other.supported))}, which is why that memo asks for a lower price.`;
  },
  "meridian-fulfillment": ({ n, lbo }) =>
    `The EBITDA figures are close, so the gap to the ask is about cash: capex takes ${money(n.capex)} a year, the LBO returns only ${pct(lbo.irr)}, and the memo stops short of the ask.`,
};

/** Two sentences: which EBITDA each exercise uses, then why the prices differ. */
export function dealBridge(companyId) {
  const f = dealFigures(byId(companyId));
  const { lbo, memo } = f;
  const range = memo.range.map((value) => usd(value)).join(" to ");
  return `Against an ask of ${usd(f.ask)}, the LBO takes the seller's ${money(f.seller)} of EBITDA and supports up to ${usd(lbo.price)} at a ${lbo.hurdle}% return, the add-backs support ${money(f.supported)} of EBITDA, and the memo prices ${money(memo.ebitda)} at ${range}. ${WHY[companyId](f)}`;
}
