// Quick Screen verdicts: one per company in companies.js, judged at a typical
// LMM price for the sector (multiples follow lesson 4G and the case answers).
// Every figure is derivable from companies.js; quickScreen.test.js recomputes
// the deciding numbers and fails on drift.
//
// go:      worth diligence spend at this price
// depends: one named price or condition decides it
// no-go:   no normal price fixes the problem
//
// priceMultiple is applied to adjusted EBITDA. `flips` says what changes the call.

export const VERDICT_LABELS = { go: "Go", depends: "Depends", "no-go": "No-go" };

export const quickScreenAtomId = (companyId) => `quick-${companyId}`;

export const QUICK_SCREENS = {
  "summit-hvac": {
    priceMultiple: 6,
    verdict: "go",
    rationale:
      "A growing service business at a fair price. No customer can sink it, a third of revenue is under contract, and cash after capex covers a normal debt load. The owner is the main risk, and that is a diligence question, not a reason to pass.",
    numbers: [
      { label: "Cash yield on price", value: "12.1%", note: "$5.5M adjusted EBITDA less $1.5M capex, over $33.0M" },
      { label: "Top customer", value: "12%", note: "Below the 20% line where one account drives price" },
      { label: "Recurring revenue", value: "35%", note: "Useful, but short of the 60% that earns a premium" },
    ],
    flips:
      "Pass above about 6.5x ($35.8M), or if the founder holds the key accounts and will not stay through a 12-month handover.",
  },
  "coastal-foods": {
    priceMultiple: 5,
    verdict: "depends",
    rationale:
      "The headline 5x is really 6.5x. Other income of $0.9M sits inside EBITDA, and gross margin is falling because cost increases are not reaching customers. There is a repricing story here, but only if you buy it off the right earnings.",
    numbers: [
      { label: "Adjusted EBITDA without other income", value: "$3.0M", note: "$3.9M less $0.9M that was zero the year before" },
      { label: "Multiple on that EBITDA", value: "6.5x", note: "$19.5M over $3.0M, for an 8% margin distributor" },
      { label: "Gross margin", value: "19.1%", note: "Down from 20.1% in one year" },
    ],
    flips:
      "Go at about $15.0M (5x of $3.0M) if contracts allow cost pass-through. Pass if the seller holds $19.5M or the 22% customer is up for rebid.",
  },
  "precision-manufacturing": {
    priceMultiple: 5.5,
    verdict: "depends",
    rationale:
      "Great margins and real certification barriers, but EBITDA doubled in a year and $1.0M of the jump came from lower SG&A and owner pay, not growth. If those cuts do not last, you are paying more than 7x for a shop built around one person.",
    numbers: [
      { label: "EBITDA from cost cuts", value: "$1.0M", note: "SG&A down $0.5M and owner comp down $0.5M in the year before a sale" },
      { label: "Multiple if the cuts reverse", value: "7.2x", note: "$22.8M over $3.15M" },
      { label: "Top customer", value: "28%", note: "Over the 20% line, and the owner likely runs the account" },
    ],
    flips:
      "Go if a quality of earnings review supports the $1.0M and the owner rolls equity and stays two years. Pass if either fails at this price.",
  },
  "bright-dental": {
    priceMultiple: 7,
    verdict: "depends",
    rationale:
      "The model works: patients come back, nobody is concentrated, and the founder does not need to be in the chair. The earnings are the problem. Other income and one-time costs make up over a third of adjusted EBITDA, and a serial acquirer has deal costs every year.",
    numbers: [
      { label: "Adjusted EBITDA without other income", value: "$2.1M", note: "$2.5M less $0.4M" },
      { label: "Multiple on that EBITDA", value: "8.3x", note: "$17.5M over $2.1M, past the 6-8x range for a small group" },
      { label: "Revenue growth", value: "32.4%", note: "Includes acquired offices. Same-store growth is not disclosed" },
    ],
    flips:
      "Go at about 7x of $2.1M ($14.7M) with same-store growth of 5% or more. Pass if growth is mostly bought or the seller holds $17.5M.",
  },
  "apex-logistics": {
    priceMultiple: 5,
    verdict: "no-go",
    rationale:
      "Revenue is shrinking, one retailer is 35% of it, and the fleet eats the cash. Losing that retailer would wipe out nearly all of EBITDA. A lower multiple does not fix a business that cannot cover its own debt service after capex.",
    numbers: [
      { label: "Revenue growth", value: "-8.6%", note: "With no sign yet of a floor" },
      { label: "Top customer", value: "35%", note: "About $3.6M of gross profit against $4.55M of adjusted EBITDA" },
      { label: "Adjusted EBITDA less capex", value: "$2.05M", note: "Against $2.6M of interest and principal paid in 2025" },
    ],
    flips:
      "Reopen it only near 3x to 3.5x of the $3.85M that excludes other income ($11.6M to $13.5M), with much of the price tied to keeping the 35% customer.",
  },
  "truenorth-saas": {
    priceMultiple: 10,
    verdict: "go",
    rationale:
      "Sticky revenue, fast growth and positive cash flow in one company, with no customer that matters on its own. Selling costs are high, but customers expand after they sign. At 10x EBITDA this is about 2x revenue, which is cheap for the growth.",
    numbers: [
      { label: "Rule of 40 score", value: "46", note: "27.9% growth plus 18.3% reported EBITDA margin" },
      { label: "Recurring revenue", value: "92%", note: "Annual contracts, with about 115% net retention" },
      { label: "Top customer", value: "8%", note: "No single account to underwrite" },
    ],
    flips:
      "Pass if your fund needs control, since the founders want to keep the majority, or if the price is set on recurring revenue: 5x is about $65M, or 22x EBITDA.",
  },
  "ironclad-construction": {
    priceMultiple: 4.5,
    verdict: "go",
    rationale:
      "Thin margins and project revenue are why it costs 4.5x and not 7x. The price already pays you for that risk: there is almost no debt, more than a year of signed work, and strong cash after capex. Worth a look, with discipline on price.",
    numbers: [
      { label: "Price over EBITDA less capex", value: "5.7x", note: "$23.6M over $4.15M" },
      { label: "Backlog cover", value: "15 months", note: "$68M of signed work on $52.8M of revenue" },
      { label: "Repeat revenue", value: "15%", note: "The reason to stop at 5x" },
    ],
    flips:
      "Pass above about 5x ($26.3M), if the surety will not bond the company without the 63-year-old owner, or if your fund does not do project risk.",
  },
  "vitality-vet": {
    priceMultiple: 7,
    verdict: "go",
    rationale:
      "Small, but the unit economics are what you want in a platform: wellness plans bring clients back, nobody is concentrated, and the founder is an operator. The price is full once you drop the acquisition add-back, so growth has to be real.",
    numbers: [
      { label: "Recurring revenue", value: "65%", note: "Wellness plans and routine care" },
      { label: "Multiple without the one-time add-back", value: "8.1x", note: "$15.05M over $1.85M. Deal costs recur in a roll-up" },
      { label: "Top customer", value: "2%", note: "No client risk. Keeping 7 vets is the real exposure" },
    ],
    flips:
      "Pass above 8x ($17.2M), if same-store growth is under 10%, or if your fund cannot buy below $10M of revenue.",
  },
  "meridian-fulfillment": {
    priceMultiple: 7,
    verdict: "depends",
    rationale:
      "Growth is solid, but little of it turns into cash. Capex takes almost half of adjusted EBITDA, net income was flat on 12% more revenue, and most customers can leave on 30 days notice. It works only if much of that capex is growth spending you can turn off.",
    numbers: [
      { label: "Adjusted EBITDA less capex", value: "$2.45M", note: "$4.65M less $2.2M" },
      { label: "Price over that cash", value: "13.3x", note: "Against 7x on the headline" },
      { label: "Contracted revenue", value: "40%", note: "The other 60% can leave on 30 days notice" },
    ],
    flips:
      "Go if at least half of capex is growth spending, or at 6x ($27.9M). Pass if the 18% customer is on 30-day terms.",
  },
};

// Go, Depends, No-go sit on one scale, so a near miss is not a full miss.
const SCALE = ["go", "depends", "no-go"];

/** 5 for the same call, 3 for one step away, 1 for the opposite call. */
export function scoreScreen(decision, verdict) {
  return 5 - 2 * Math.abs(SCALE.indexOf(decision) - SCALE.indexOf(verdict));
}

/** The price a screen is judged at, in $M of enterprise value (one decimal, half up). */
export const screenPrice = (company) => {
  const price = QUICK_SCREENS[company.id].priceMultiple * company.keyMetrics.adjustedEbitda;
  return Math.round(price * 10 + 1e-6) / 10;
};
