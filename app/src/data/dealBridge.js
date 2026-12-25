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
import { buildCaseModel, buildModel, statedMaxPrice } from "../utils/lboMath.js";
import { formatMultiple, formatPercent, formatValue } from "../utils/format.js";
import { roundMoney } from "../utils/memoFormat.js";
import { buildAddBackCase, supportedEbitda } from "./addBackCases.js";
import { COMPANIES } from "./companies.js";
import { TARGET_FLOOR } from "./lboCases.js";
import { askingPrice, lboPrice, memoCase, memoNumbers, meridianCaseRange } from "./memoCases.js";
import { QUICK_SCREENS } from "./quickScreen.js";

export { TARGET_FLOOR };

const usd = (value) => formatValue(roundMoney(value), "$M");
const pct = (value) => formatPercent(value);
const x = (value) => formatMultiple(value);
const roundK = (value) => Math.round(value * 1000) / 1000;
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
  return statedMaxPrice(buildModel({ ...a, growth: 0, marginStep: 0 }));
}

/** The seller's EBITDA with deal costs left in and one-off other income taken out. */
const strictEbitda = ({ seller, n, items }) => seller - n.oneTime + items["other-income"];

/** The ask over that EBITDA, and the return on it. */
function strictTest(f) {
  const ebitda = strictEbitda(f);
  return { multiple: x(f.n.ask / ebitda), irr: pct(returnOn(f.company, ebitda)) };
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
    `The memo removes all ${money(n.costCuts)} of the 2025 cost cuts until they are proven, while the evidence shows only ${money(-items["open-positions"] - items["owner-replacement"])} of cost coming back and adds ${money(items["new-machine"])} for a full year of the new machine, but every version says to pay less than the ask.`,
  "bright-dental": ({ n, lbo, items }) =>
    `The seller's figure holds ${money(n.otherIncome)} of other income that will not recur, and the add-backs also strike ${money(n.oneTime - items["one-time"])} of deal costs and credit ${money(items.oakmont + items["agency-staff"])} for the Oakmont office and agency staff, so a deal that returns ${pct(lbo.irr)} even on the seller's figure needs a lower price.`,
  "apex-logistics": ({ company, items }) =>
    `The add-backs credit ${money(items["accident-costs"] + items["rental-trucks"])} of unusual 2025 costs that the memo leaves out, but the LBO loses money at the ask because revenue keeps falling, and the memo's range applies only if revenue holds steady, when the same LBO supports about ${usd(steadyPrice(company))}.`,
  "truenorth-saas": (f) =>
    `The add-backs credit ${money(f.items["support-move"] + f.items.recruiting)} for the support move and recruiting but charge ${money(-f.items["software-development"] - f.items.hosting)} for software development and hosting, and at the ask the LBO returns ${band(f)}, so the memo proceeds, though the top of its range needs growth above the LBO's ${f.lbo.growth}%.`,
  "ironclad-construction": (f) =>
    `The add-backs take out ${money(-f.items["change-orders"])} of change orders that the client refused, and with debt limited by the surety (the company that guarantees its projects) the LBO returns ${band(f)}, so the memo proceeds at the ask, though the top of its range returns only ${pct(f.lbo.irrAt(f.memo.multiples[1]))} and needs growth above the LBO's ${f.lbo.growth}%.`,
  "vitality-vet": (f) => {
    const here = strictTest(f);
    const other = dealFigures(byId("bright-dental"));
    const there = strictTest(other);
    return `Striking the deal costs lifts the ask to ${here.multiple} and cuts the return to ${here.irr}, still enough to proceed, while the same test at BrightSmile, where ${money(other.n.otherIncome)} of one-off other income comes out too, gives ${there.multiple} and ${there.irr}, which is why that memo asks for a lower price.`;
  },
  "meridian-fulfillment": ({ n, lbo }) =>
    `The EBITDA figures are close, so the gap to the ask is about cash: capex takes ${money(n.capex)} a year, the LBO returns only ${pct(lbo.irr)}, and the memo stops below both the ask and the case answer's ${meridianCaseRange(n)}, a range set before any discount for capex.`,
};

/** Every step from the seller's adjusted EBITDA to the supported figure. */
export function ebitdaWalk(companyId) {
  const company = byId(companyId);
  const { seller, supported } = dealFigures(company);
  const steps = buildAddBackCase(company).items
    .map((item) => ({
      label: item.title,
      // The seller's adjusted figure already holds the case's own add-backs.
      amount: roundK(item.supported - (item.addBack ? item.claimed : 0)),
    }))
    .filter(({ amount }) => amount !== 0);
  return { from: seller, steps, to: supported };
}

/** Two sentences: which EBITDA each exercise uses, then why the prices differ. */
export function dealBridge(companyId) {
  const f = dealFigures(byId(companyId));
  const { lbo, memo } = f;
  const range = memo.range.map((value) => usd(value)).join(" to ");
  return `Against an ask of ${usd(f.ask)}, the LBO takes the seller's ${money(f.seller)} of EBITDA and supports up to ${usd(lbo.price)} at a ${lbo.hurdle}% return, the add-backs support ${money(f.supported)} of EBITDA, and the memo prices ${money(memo.ebitda)} at ${range}. ${WHY[companyId](f)}`;
}
