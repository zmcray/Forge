/**
 * Reference notes for the IC memo, one per company: the call, the price range a
 * committee could defend, what a strong memo covers, and the best case for a
 * different call. They follow the case answers in companies.js, lesson 4G and
 * the Quick Screen verdicts (go: proceed; depends: a lower price; no-go: pass).
 *
 * Text is written as functions of `figures(company)`, so every number that the
 * statements hold is computed when shown. Facts that live only in prose (a
 * backlog, a vet count) are typed here and checked in memoCases.test.js.
 */
import { COMPANIES } from "./companies.js";
import { QUICK_SCREENS } from "./quickScreen.js";
import { formatMultiple, formatPercent, formatValue } from "../utils/format.js";
import { buildCaseModel, buildModel, statedMaxMultiple, statedMaxPrice } from "../utils/lboMath.js";
import { roundMoney } from "../utils/memoFormat.js";
import { formatMoney } from "../utils/addBackMath.js";
import { supportedEbitda } from "./addBackCases.js";
import { TARGET_FLOOR } from "./lboCases.js";

const usd = (value) => formatValue(roundMoney(value), "$M");
const exact = (value) => formatValue(Number(value.toFixed(2)), "$M");
const pct = (value) =>
  formatPercent(value, { decimals: Number.isInteger(value) ? 0 : 1 });
const x = (value) => formatMultiple(value);
const last = (series) => series[1];
const change = (series) => series[1] - series[0];

/** The raw numbers behind the notes. */
export function memoNumbers(company) {
  const { incomeStatement: is, balanceSheet: bs, cashFlow: cf, keyMetrics: km } = company;
  const { ownerPerks, oneTimeExpenses, aboveMarketRent } = is.addBacks;
  const adjusted = km.adjustedEbitda;
  const otherIncome = last(is.otherIncome);
  const capex = -cf.capex;
  const debt = bs.currentDebt + bs.ltDebt;
  const askMultiple = QUICK_SCREENS[company.id].priceMultiple;
  const priorEbitda =
    is.netIncome[0] + is.interestExpense[0] + is.depreciation[0] + is.amortization[0];
  const costCuts = -change(is.sgaExpense) - change(is.ownerComp);
  return {
    adjusted,
    reported: km.ebitda,
    addBacks: ownerPerks + oneTimeExpenses + aboveMarketRent,
    oneTime: oneTimeExpenses,
    perks: ownerPerks,
    otherIncome,
    operating: adjusted - otherIncome,
    capex,
    afterCapex: adjusted - capex,
    ownerCost: last(is.ownerComp) + ownerPerks,
    costCuts,
    afterCuts: adjusted - costCuts,
    debt,
    netDebt: debt - bs.cash,
    debtService: last(is.interestExpense) - cf.debtPayments,
    topCustomerProfit: (last(is.grossProfit) * km.customerConcentration) / 100,
    topCustomerRevenue: (company.revenue * km.customerConcentration) / 100,
    transactional: (company.revenue * (100 - km.recurringRevenuePct)) / 100,
    marginPoints: (company.revenue * 2) / 100,
    freeCash: cf.netIncome + cf.da + cf.changeWc + cf.capex,
    workingCapital: cf.changeWc,
    dso: (bs.ar / company.revenue) * 365,
    incrementalMargin: Number(
      (((km.ebitda - priorEbitda) / change(is.revenue)) * 100).toFixed(1),
    ),
    askMultiple,
    ask: askMultiple * adjusted,
  };
}

/** Meridian's case answer calls these multiples fair, before any discount for capex. */
export function meridianCaseRange(n) {
  const [low, high] = [6.5, 7.5];
  return `${x(low)} to ${x(high)} (${usd(low * n.adjusted)} to ${usd(high * n.adjusted)})`;
}

/** The paper LBO at the asking price, and the most a buyer can pay at the hurdle. */
export function lboPrice(company) {
  const model = buildCaseModel(company);
  const { a, exit } = model;
  return {
    irr: exit.irr,
    hurdle: a.hurdle,
    growth: a.growth,
    multiple: statedMaxMultiple(model),
    floorMultiple: statedMaxMultiple(model, TARGET_FLOOR),
    price: roundMoney(statedMaxPrice(model)),
    irrAt: (entryMultiple) => buildModel({ ...a, entryMultiple }).exit.irr,
  };
}

const lboLine = ({ irr, hurdle, multiple, price }) =>
  `The paper LBO returns ${irr < 0 ? "a loss" : pct(irr)} at the ask. A buyer who needs ${hurdle}% could pay up to ${usd(price)}, or ${x(multiple)} the seller's EBITDA.`;

/** Adjusted EBITDA and asking multiple with other income and one-time costs both out. */
function strictAsk(id) {
  const n = memoNumbers(COMPANIES.find((c) => c.id === id));
  return x(n.ask / (n.operating - n.oneTime));
}

function figures(company) {
  const n = memoNumbers(company);
  const { incomeStatement: is, keyMetrics: km } = company;
  return {
    id: company.id,
    n,
    is,
    km,
    revenue: usd(company.revenue),
    growth: pct(km.revenueGrowth),
    recurring: pct(km.recurringRevenuePct),
    top: pct(km.customerConcentration),
    adjusted: exact(n.adjusted),
    operating: exact(n.operating),
    otherIncome: exact(n.otherIncome),
    addBacks: exact(n.addBacks),
    oneTime: exact(n.oneTime),
    capex: exact(n.capex),
    afterCapex: exact(n.afterCapex),
    ask: usd(n.ask),
    askMultiple: x(n.askMultiple),
    lbo: lboPrice(company),
    supported: formatMoney(supportedEbitda(company).point),
  };
}

const NOTES = {
  "summit-hvac": {
    recommendation: "proceed",
    basis: { label: "the seller's adjusted EBITDA", of: (n) => n.adjusted },
    multiples: [5.5, 6.5],
    call: () =>
      "A growing service business at a fair price. The owner is the risk, and terms can deal with it.",
    covers: {
      price: (f) => [
        `Prices the clean ${f.adjusted}, not a figure that also swaps the owner's ${exact(f.n.ownerCost)} for a $250K manager. The add-back evidence supports ${f.supported} with that swap: that is what the business could earn, not yet what a buyer should pay for.`,
        `${f.askMultiple} is a ${pct(Number(((f.n.afterCapex / f.n.ask) * 100).toFixed(1)))} cash yield after capex. ${f.recurring} recurring revenue is short of the 60% that earns a premium.`,
      ],
      business: (f) => [
        `Commercial HVAC in three branches, ${f.revenue} of revenue growing ${f.growth}, with ${f.recurring} under service contracts.`,
        "The founder wants to retire in 2-3 years, so the sale is a real succession.",
      ],
      thesis: (f) => [
        "Customers and estimating hold without the founder once a manager is in place.",
        `Contracts keep growing from ${f.recurring} of revenue, which is what earns a better exit multiple.`,
        `${f.afterCapex} of adjusted EBITDA after capex carries a normal debt load.`,
      ],
      risks: (f) => [
        `The founder costs ${exact(f.n.ownerCost)} a year and may hold the relationships. Require a 12-month handover, a rollover stake, and a manager hired before close.`,
        `SG&A rose only ${exact(change(f.is.sgaExpense))} on ${f.growth} growth. Budget for overhead the business has put off.`,
      ],
      diligence: () => [
        "Which accounts and estimates sit only with the founder. Interview the branch managers.",
        "Whether service contracts transfer on a change of control.",
        "How much of the growth is repeat service work, not one-off installs.",
      ],
      change: (f) => [
        `A price above about 6.5x (${usd(6.5 * f.n.adjusted)}), or a founder who holds the key accounts and will not stay.`,
      ],
    },
    otherCall: () =>
      "A lower price can earn full marks if the memo sizes what a real management team would cost and prices the business after it.",
  },

  "coastal-foods": {
    recommendation: "lower",
    basis: { label: "adjusted EBITDA without other income", of: (n) => n.operating },
    multiples: [4.5, 5.5],
    call: (f) =>
      `There is a repricing story, but only off ${f.operating} of EBITDA, not the seller's ${f.adjusted}.`,
    covers: {
      price: (f) => [
        `Takes out ${f.otherIncome} of other income that was zero the year before. The ${f.ask} ask is really ${x(f.n.ask / f.n.operating)}.`,
        `Tests the ${f.oneTime} of one-time costs, because SG&A grew faster than sales.`,
      ],
      business: (f) => [
        `Specialty food distributor, ${f.revenue} of revenue, ${f.recurring} from contracted accounts.`,
        "The second-generation owner wants to grow and lacks the capital.",
      ],
      thesis: (f) => [
        "The margin squeeze is slow pricing, not lost pricing power.",
        `Winning back 200 bps of gross margin adds about ${usd(f.n.marginPoints)} of EBITDA with SG&A held flat.`,
        "The return comes from that repair, with no help from a higher multiple.",
      ],
      risks: (f) => [
        `Gross margin fell to ${pct(f.km.grossMargin)} with no gross profit growth. Reprice contracts before close or lower the price.`,
        `One customer is ${f.top} of revenue. Hold back part of the price until that account renews.`,
        `Working capital used ${exact(-f.n.workingCapital)} of cash and there is little cash on hand. Set a working capital peg (the normal level the seller must leave in the business).`,
      ],
      diligence: (f) => [
        "What the other income is and whether it recurs.",
        "Cost pass-through terms in the largest contracts.",
        `Why depreciation doubled, and the receivables aging behind a ${f.n.dso.toFixed(1)} day DSO (days sales outstanding, how long customers take to pay).`,
      ],
      change: (f) => [
        `Pay more if the other income proves to recur. Pass if the seller holds ${f.ask} or the ${f.top} customer is up for rebid.`,
      ],
    },
    otherCall: () =>
      "A pass can earn full marks if the memo shows the margin loss is structural: customers with other choices and no contract right to reprice.",
  },

  "precision-manufacturing": {
    recommendation: "lower",
    basis: { label: "adjusted EBITDA before the 2025 cost cuts", of: (n) => n.afterCuts },
    multiples: [5.5, 6.5],
    call: (f) =>
      `A rare shop, but ${exact(f.n.costCuts)} of its EBITDA came from cost cuts in the year before a sale. Pay for those once they are proven.`,
    covers: {
      price: (f) => [
        `SG&A and owner pay fell by ${exact(f.n.costCuts)} in 2025. Without those cuts, adjusted EBITDA is ${exact(f.n.afterCuts)} and the ask is ${x(f.n.ask / f.n.afterCuts)}.`,
        `Weighs capex of ${f.capex}: about ${exact(last(f.is.depreciation))} looks like maintenance.`,
      ],
      business: (f) => [
        `Certified aerospace and medical machining, ${f.revenue} of revenue at a ${pct(f.km.grossMargin)} gross margin.`,
        "The owner is out of floor space and out of hours, so growth needs a partner.",
      ],
      thesis: (f) => [
        "AS9100 and ISO 13485 approval keeps customers in place and holds pricing.",
        "The 2025 cost level is real, not spending put off ahead of a sale.",
        `New capacity turns existing demand into growth on top of the ${f.growth} last year.`,
      ],
      risks: (f) => [
        "The owner is the technical expertise. Rollover equity, two to three years of service, and a technical director hired early.",
        `One customer is ${f.top} of revenue. Tie an earnout or escrow to keeping it.`,
        "One building is a single point of failure. Check insurance and backup capacity.",
      ],
      diligence: () => [
        "A quality of earnings review of the SG&A and owner pay cuts, line by line.",
        "Whether the largest customer buys on a supply agreement or on purchase orders.",
        "Machine ages, to split maintenance capex from growth.",
      ],
      change: (f) => [
        `The full ${f.ask} is fair if the cuts hold up and the owner rolls equity. Pass if both fail.`,
      ],
    },
    otherCall: (f) =>
      `Proceeding at the ${f.ask} ask can earn full marks if closing depends on proof of the cost cuts and on the owner staying.`,
  },

  "bright-dental": {
    recommendation: "lower",
    basis: { label: "adjusted EBITDA without other income", of: (n) => n.operating },
    multiples: [6, 8],
    call: (f) =>
      `The model works. The earnings are overstated, so price ${f.operating}, not ${f.adjusted}.`,
    covers: {
      price: (f) => [
        `Takes out ${f.otherIncome} of other income, which makes the ask ${x(f.n.ask / f.n.operating)} against 6-8x for a group this size.`,
        `Challenges the ${f.oneTime} of one-time costs. A serial buyer has deal costs every year, and without them EBITDA is ${exact(f.n.operating - f.n.oneTime)} and the ask is ${strictAsk(f.id)}.`,
      ],
      business: (f) => [
        `Five dental offices, ${f.revenue} of revenue, ${f.recurring} from returning patients, no patient concentration.`,
        "The founder runs the business and does not treat patients, so growth does not wait on one dentist.",
      ],
      thesis: () => [
        "Same-store growth is healthy without the acquired offices.",
        "Practices bought at 4-6x are worth more inside a larger group.",
        "Dentists stay after their practice is bought.",
      ],
      risks: (f) => [
        `Growth of ${f.growth} includes bought revenue. Pay for same-store growth only.`,
        `Debt is ${exact(f.n.debt)}, or ${x(f.n.debt / f.n.operating)} of EBITDA without other income. Leave room for the next acquisitions.`,
        "Losing dentists loses revenue. Retention agreements and equity for the key ones.",
      ],
      diligence: () => [
        "Same-store growth by office, with the closing date of each acquisition.",
        "Every invoice behind the one-time costs, and the same figure for 2024.",
        "What the other income is.",
      ],
      change: (f) => [
        `Same-store growth of 5% or more supports the deal. Pass if growth is mostly bought or the seller holds ${f.ask}.`,
      ],
    },
    otherCall: () =>
      "A pass can earn full marks if the memo shows that, once other income and deal costs are out, the price leaves no room for error.",
  },

  "apex-logistics": {
    recommendation: "pass",
    basis: { label: "adjusted EBITDA without other income", of: (n) => n.operating },
    multiples: [3, 3.5],
    call: () =>
      "Shrinking revenue, one customer who can end it, and a fleet that takes the cash. A lower multiple does not fix that.",
    covers: {
      price: (f) => [
        `Takes out ${f.otherIncome} of other income, leaving ${f.operating}.`,
        `Names the price that would reopen it, about 3-3.5x once revenue has found a floor, against ${exact(f.n.netDebt)} of net debt. Or argues that no price works.`,
      ],
      business: (f) => [
        `Heavy-item home delivery, ${f.revenue} of revenue, down ${pct(-f.km.revenueGrowth)} as pandemic demand faded.`,
        "It is for sale while the direction of revenue is still unknown.",
      ],
      thesis: (f) => [
        "To invest you would need revenue to find a floor, the largest retailer to stay, and capex to fall. None is shown.",
        `Adjusted EBITDA after capex is ${f.afterCapex}, against ${exact(f.n.debtService)} of interest and principal.`,
      ],
      risks: (f) => [
        `One retailer is ${f.top} of revenue and about ${usd(f.n.topCustomerProfit)} of gross profit. Losing it takes most of EBITDA. Only an earnout tied to it would help.`,
        "Contractors could be reclassified as employees. Size the cost before any bid.",
        `Free cash flow was ${exact(f.n.freeCash)}, and most of it came from working capital that will not repeat.`,
      ],
      diligence: () => [
        "The largest retailer's contract: term, volume commitment, and notice period.",
        "Monthly revenue since the peak, to see whether there is a floor.",
        "How much of capex only replaces trucks.",
      ],
      change: () => [
        "Two quarters of stable revenue, a signed multi-year contract with the largest retailer, and most of the price paid only if it stays.",
      ],
    },
    otherCall: () =>
      "A low bid can earn full marks at about 3-3.5x of EBITDA without other income, with much of the price tied to keeping the largest customer.",
  },

  "truenorth-saas": {
    recommendation: "proceed",
    basis: { label: "the seller's adjusted EBITDA", of: (n) => n.adjusted },
    multiples: [8, 12],
    call: () =>
      "Sticky revenue, fast growth and positive cash flow in one company, at a price set on EBITDA.",
    covers: {
      price: (f) => [
        `${f.askMultiple} EBITDA is only ${x(f.n.ask / last(f.is.revenue))} revenue, cheap for a Rule of 40 score of ${Math.round(f.km.revenueGrowth + f.km.ebitdaMargin)}.`,
        "Expects the seller to argue for 4-6x recurring revenue, and says how high it would go. Treats capitalized software as a cost.",
        `Says what 12x needs. At that price the paper LBO returns ${pct(f.lbo.irrAt(12))}, so the top of the range is only for a buyer who believes growth stays well above ${f.lbo.growth}%.`,
      ],
      business: (f) => [
        `Compliance software, ${f.revenue} of revenue growing ${f.growth}, ${f.recurring} recurring, and customers who spend more each year.`,
        "The founders want money to expand sales, and want to keep the majority.",
      ],
      thesis: (f) => [
        "Net retention near 115% holds in the newer customer groups.",
        "More sales spending wins customers without stretching the 20-month payback.",
        `The ${pct(f.km.grossMargin)} gross margin rises as hosting and support scale.`,
      ],
      risks: () => [
        "A large security platform bundles a good-enough version. Test win rates against bundles, and invest in product depth.",
        "Payback of 20 months against a 12-month benchmark. Release the money in stages against sales efficiency.",
        "A minority stake has no control. Ask for board seats, vetoes and exit rights.",
      ],
      diligence: () => [
        "Gross retention and retention by customer group, not the blended net figure.",
        "Payback by segment, and whether it is getting better.",
        "The capitalization policy behind $3.2M of software on the balance sheet.",
      ],
      change: () => [
        "Gross retention below 85%, a price set on recurring revenue that growth cannot support, or a fund that needs control.",
      ],
    },
    otherCall: () =>
      "A price near 5x recurring revenue can earn full marks as growth equity, if the memo shows the growth that pays for it. A pass because the founders keep control can too.",
  },

  "ironclad-construction": {
    recommendation: "proceed",
    basis: { label: "the seller's adjusted EBITDA", of: (n) => n.adjusted },
    multiples: [4, 5],
    call: () =>
      "Thin margins and project revenue are why it is cheap. The ask pays for that risk, and about 5x is the limit.",
    covers: {
      price: (f) => [
        `${f.askMultiple} is ${x(f.n.ask / f.n.afterCapex)} EBITDA after capex. With ${f.recurring} repeat revenue, 5x is the ceiling, not the target.`,
        `Says what 5x needs. Above ${x(f.lbo.floorMultiple)} the paper LBO returns less than the ${TARGET_FLOOR}% that funds usually want, and at 5x it returns ${pct(f.lbo.irrAt(5))}. The top of the range is only for a buyer who believes in growth well above ${f.lbo.growth}%.`,
        "Accepts the rent add-back only if the lease to the owner is reset at close.",
      ],
      business: (f) => [
        `Commercial contractor in government, healthcare and education, ${f.revenue} of revenue with a $68M backlog.`,
        "The owner is 63 and needs a successor and a stronger balance sheet for larger bonds.",
      ],
      thesis: () => [
        "Backlog converts at past margins. It was not bought with low bids.",
        "The estimating team stays and keeps overruns under 2%.",
        "More bonding capacity opens larger jobs, and maintenance work adds repeat revenue.",
      ],
      risks: (f) => [
        `One $1M overrun takes ${pct(Math.round((1 / f.n.reported) * 100))} of reported EBITDA. Review every open job and hold escrow against losses.`,
        "The owner wins the work. A handover of two years, and equity for estimators and project leads.",
        "The surety limits debt. Keep leverage near 2x and agree the bond terms before close.",
      ],
      diligence: () => [
        "Margin on each job in backlog against completed work.",
        "Whether the surety will bond the company without the owner.",
        "How much of the backlog is signed.",
      ],
      change: (f) => [
        `A price above about 5x (${usd(5 * f.n.adjusted)}), a surety that will not bond without the owner, or lower margins in backlog.`,
      ],
    },
    otherCall: () =>
      "A pass can earn full marks if the memo shows the return cannot reach the fund's target when the surety (the company that guarantees its projects) caps debt.",
  },

  "vitality-vet": {
    recommendation: "proceed",
    basis: { label: "the seller's adjusted EBITDA", of: (n) => n.adjusted },
    multiples: [6, 8],
    call: () =>
      "Small, but the clinic economics are what a platform needs. The price is full, so growth has to be real.",
    covers: {
      price: (f) => [
        `Without the ${f.oneTime} add-back for deal costs the ask is ${x(f.n.ask / (f.n.adjusted - f.n.oneTime))}. Says so, and says why it still pays: growth of the existing clinics.`,
        `Explains why BrightSmile gets a lower price for the same add-back. There ${exact(memoNumbers(COMPANIES.find((c) => c.id === "bright-dental")).otherIncome)} of other income has to come out too, and the ask becomes ${strictAsk("bright-dental")}. Here other income is ${f.otherIncome} and the ask stays near 8x.`,
        "Stays in the 6-8x range for a small group. Does not pay the 10-12x of a large platform.",
      ],
      business: (f) => [
        `Three veterinary clinics, ${f.revenue} of revenue, ${f.recurring} from wellness plans and routine care.`,
        "The founder wants capital to buy three or four more clinics.",
      ],
      thesis: () => [
        "Same-store growth holds above 10%.",
        "Clinics can still be bought at 4-6x and brought to group margins.",
        "The founder can run seven or eight sites, or hire someone who can.",
      ],
      risks: () => [
        "Each of the 7 vets carries about 14% of revenue. Retention bonuses, equity and manageable caseloads.",
        "Overhead grew faster than sales, ahead of the scale to pay for it. Tie new hires to closed deals.",
        "Three clinics is a small base. Release acquisition money in stages.",
      ],
      diligence: () => [
        "Same-store growth by clinic, without the acquired revenue.",
        "Vet contracts, tenure, and whether non-competes hold.",
        "What the one-time costs were, and what they will be per clinic bought.",
      ],
      change: (f) => [
        `A price above 8x (${usd(8 * f.n.adjusted)}), or same-store growth under 10%.`,
      ],
    },
    otherCall: () =>
      "A lower price can earn full marks if the memo disallows the deal costs. A pass can too, if the fund cannot invest at this size.",
  },

  "meridian-fulfillment": {
    recommendation: "lower",
    basis: { label: "the seller's adjusted EBITDA", of: (n) => n.adjusted },
    multiples: [6, 6.5],
    call: () =>
      "Solid growth that does not turn into cash. Pay less until the seller shows how much capex is optional.",
    covers: {
      price: (f) => [
        `Capex of ${f.capex} leaves ${f.afterCapex}, so the ask is ${x(f.n.ask / f.n.afterCapex)} of that cash.`,
        `Goes below the case answer's ${meridianCaseRange(f.n)}. That range is before any discount for capex, which is why it includes the ${f.askMultiple} ask and this one does not.`,
        `Asks for proof that ${f.otherIncome} of other income recurs. Explains how ${f.recurring} contracted revenue, under the 60% bar, limits the multiple in a 6-8x sector.`,
      ],
      business: (f) => [
        `Order fulfillment for online brands from three warehouses, ${f.revenue} of revenue growing ${f.growth}.`,
        "The owner wants money for a fourth site and technology.",
      ],
      thesis: (f) => [
        "Much of capex is growth spending you can turn off.",
        `Automation lifts margin. In 2025 only ${pct(f.n.incrementalMargin)} of new revenue reached EBITDA.`,
        "Customers will sign contracts in return for price or service.",
      ],
      risks: (f) => [
        `About ${usd(f.n.transactional)} of revenue can leave on 30 days notice. Convert the largest accounts to contracts before close.`,
        `One customer is ${f.top} of revenue. Tie part of the price to keeping it.`,
        "Amazon can undercut on price. Stay with brands that need custom work and returns.",
      ],
      diligence: () => [
        "Capex split into maintenance and growth, by project.",
        "Contract terms and notice period for the top ten customers.",
        "Orders by month and by warehouse, to test peak capacity.",
      ],
      change: (f) => [
        `Pay the ${f.ask} ask if at least half of capex is growth spending. Pass if the ${f.top} customer is on 30-day terms.`,
      ],
    },
    otherCall: () =>
      "Paying the ask can earn full marks if the memo shows which capex is growth. A pass can too, if it argues that the cash never arrives.",
  },
};

const buildCase = (company) => {
  const f = figures(company);
  const { recommendation, basis, multiples, call, covers, otherCall } = NOTES[company.id];
  const ebitda = Number(basis.of(f.n).toFixed(2));
  return {
    companyId: company.id,
    recommendation,
    call: call(f),
    basisLabel: basis.label,
    ebitda,
    multiples,
    range: multiples.map((m) => roundMoney(m * ebitda)),
    covers: Object.fromEntries(
      Object.entries(covers).map(([key, points]) => [
        key,
        key === "price" ? [...points(f), lboLine(f.lbo)] : points(f),
      ]),
    ),
    otherCall: otherCall(f),
  };
};

const cache = new Map();

/** The reference for one built-in company, or null for an unknown id. */
export function memoCase(companyId) {
  if (!cache.has(companyId)) {
    const company = COMPANIES.find((c) => c.id === companyId);
    // Not cached: unknown ids come from requests and would pile up.
    if (!company || !Object.hasOwn(NOTES, companyId)) return null;
    cache.set(companyId, buildCase(company));
  }
  return cache.get(companyId);
}

/** The price on the table: the Quick Screen price, so both exercises judge one deal. */
export function askingPrice(company) {
  const { ask, askMultiple, adjusted } = memoNumbers(company);
  return { ev: roundMoney(ask), multiple: askMultiple, ebitda: adjusted };
}

/** "$13.5M to $16.5M (4.5x to 5.5x $3.0M, adjusted EBITDA without other income)" */
export function rangeText({ range, multiples, ebitda, basisLabel }) {
  return `${range.map((v) => formatValue(v, "$M")).join(" to ")} (${multiples.map((m) => formatValue(m, "x")).join(" to ")} ${formatValue(ebitda, "$M")}, ${basisLabel})`;
}

/** "below" | "inside" | "above" the defensible range, or null when no price was given. */
export function pricePosition({ range }, ev) {
  if (ev === null) return null;
  if (ev < range[0]) return "below";
  return ev > range[1] ? "above" : "inside";
}
