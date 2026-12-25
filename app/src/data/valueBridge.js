/**
 * Value Creation Bridge scenarios.
 *
 * Seven hand-crafted PE investment scenarios, each illustrating a distinct
 * value creation thesis. Entry/exit states are math-consistent (EV = EBITDA
 * * multiple) and verified by data integrity tests. Bridge decomposition is
 * always derived via calculateBridge() at render time, never stored here.
 *
 * Each scenario links to one canonical company from companies.js for
 * narrative flavor. The numbers are hypothetical investment models, not
 * the real company state.
 *
 * Plan debt paydown must be fundable from cash after interest, taxes, and capex.
 *
 * exerciseTarget.constraints caps assumptions the prompt puts off limits
 * ({ key: max }); gradeExercise enforces them. exerciseTarget.solution is the
 * worked route the hint describes; valueBridge.test.js proves it hits the target.
 */
export const BRIDGE_SCENARIOS = [
  // -- 1. BASELINE PLATFORM (services) --------------------------------
  {
    id: "services-platform",
    label: "Services Platform (Baseline)",
    thesis: "Conservative platform acquisition in a fragmented services market",
    description:
      "The textbook PE playbook. Buy a founder-led services business at 6x, professionalize ops and management, grow organically at GDP+, refinance out the founder debt, exit at a premium multiple once the business can run without the founder.",
    companyId: "summit-hvac",
    relatedQuestions: [
      { companyId: "summit-hvac", questionId: "summit-hvac-q1" },
      { companyId: "summit-hvac", questionId: "summit-hvac-q3" },
    ],
    keyLesson:
      "The baseline return: roughly 2.9x is achievable with modest 9% growth, ~310 bps of margin expansion, and a turn and a half of multiple expansion. Every driver contributes; nothing heroic.",
    entry: {
      revenue: 32.5,
      ebitda: 5.5,
      ebitdaMargin: 16.9,
      multiple: 6.0,
      enterpriseValue: 33.0,
      netDebt: 8.0,
    },
    exit: {
      revenue: 50.0,
      ebitda: 10.0,
      ebitdaMargin: 20.0,
      multiple: 7.5,
      enterpriseValue: 75.0,
      netDebt: 2.0,
    },
    assumptions: {
      revenueCAGR: 9.0,
      marginExpansion: 310, // bps
      multipleExpansion: 1.5,
      debtPaydown: 6,
      holdPeriod: 5,
    },
    sliderRanges: {
      revenueCAGR: { min: 0, max: 18, step: 0.5 },
      marginExpansion: { min: -200, max: 600, step: 25 },
      multipleExpansion: { min: -1.5, max: 3, step: 0.25 },
      debtPaydown: { min: 0, max: 8, step: 0.5 },
    },
    exerciseTarget: {
      moic: 4.0,
      prompt: "Hit 4.0x MOIC. The plan case delivers about 2.9x. Which lever gives you the extra turn?",
      hint: "Multiple expansion has the most leverage on a services business with a healthy EBITDA base, but 8x is about the ceiling for HVAC. One route: 13.5% revenue CAGR, +400 bps of margin, +2.0x on the multiple, and the plan's $6M of paydown gets you to about 4.0x.",
      solution: { revenueCAGR: 13.5, marginExpansion: 400, multipleExpansion: 2.0, debtPaydown: 6 },
    },
  },

  // -- 2. DENTAL ROLL-UP (growth-heavy) --------------------------------
  {
    id: "dental-rollup",
    label: "Dental Roll-Up (Growth Heavy)",
    thesis: "Platform + aggressive add-on acquisitions in a fragmented vertical",
    description:
      "Buy a small platform with a scalable back office at 6x, then stack add-ons at 4-5x, below the platform's own multiple. That spread is the arbitrage. Revenue CAGR is mostly inorganic, and the add-ons cost real money: about $5M of acquired EBITDA is roughly $23M of purchase price, paid from cash flow plus $14M of new debt, so net debt ends at about 2.0x. The plan exits at 7.5x, well under the 10-12x rule of thumb for scaled dental platforms.",
    companyId: "bright-dental",
    relatedQuestions: [
      { companyId: "bright-dental", questionId: "bright-dental-q1" },
      { companyId: "bright-dental", questionId: "bright-dental-q4" },
    ],
    keyLesson:
      "Roll-ups rewrite the return math. Debt paydown goes negative (new debt for M&A), but EBITDA growth from add-ons dominates. About 6x is a top-quartile outcome, and only if you count the acquisition debt; leave it out and the model flatters itself by nearly two turns.",
    entry: {
      revenue: 10.0,
      ebitda: 2.0,
      ebitdaMargin: 20.0,
      multiple: 6.0,
      enterpriseValue: 12.0,
      netDebt: 4.0,
    },
    exit: {
      revenue: 40.0,
      ebitda: 8.8,
      ebitdaMargin: 22.0,
      multiple: 7.5,
      enterpriseValue: 66.0,
      netDebt: 18.0,
    },
    assumptions: {
      revenueCAGR: 32.0,
      marginExpansion: 200,
      multipleExpansion: 1.5,
      debtPaydown: -14, // new debt funds the add-ons
      holdPeriod: 5,
    },
    sliderRanges: {
      revenueCAGR: { min: 5, max: 50, step: 1 },
      marginExpansion: { min: -100, max: 500, step: 25 },
      multipleExpansion: { min: 0, max: 3, step: 0.25 },
      debtPaydown: { min: -20, max: 4, step: 0.5 },
    },
    exerciseTarget: {
      moic: 8.0,
      prompt: "The plan case delivers about 6x. Push this roll-up to 8x MOIC. What combination of growth and margin gets you there?",
      hint: "Roll-ups compound. At 38% revenue CAGR and +300 bps of margin you clear 8x with the plan's exit multiple. More acquired growth usually means more acquisition debt too, so check what happens when you add it.",
      solution: { revenueCAGR: 38, marginExpansion: 300, multipleExpansion: 1.5, debtPaydown: -14 },
    },
  },

  // -- 3. MARGIN TURNAROUND (low-margin distributor) -------------------
  {
    id: "margin-turnaround",
    label: "Margin Turnaround (Low-Margin Distributor)",
    thesis: "Undermanaged business with material margin expansion opportunity",
    description:
      "A Coastal-like distributor with an 8% EBITDA margin that has already survived a QoE. (Coastal's own claimed 8.1% drops to about 6% once other income is stripped out, see lesson 3E.) The PE thesis: professional procurement, repricing with cost pass-through, route optimization. Revenue grows slowly but margin expands ~300 bps, the top of what a thin-margin, pass-through industry usually gives. The equity return comes mostly from margin expansion, a better exit multiple, and deleveraging, not top-line growth.",
    companyId: "coastal-foods",
    relatedQuestions: [
      { companyId: "coastal-foods", questionId: "coastal-foods-q3" },
      { companyId: "coastal-foods", questionId: "coastal-foods-q4" },
    ],
    keyLesson:
      "Low-margin businesses are high-leverage margin expansion plays. Every 100 bps of margin on a $50M revenue base is $0.5M of EBITDA, which at a 6x multiple is $3M of EV. Margin is the cheapest way to create value when growth is hard.",
    entry: {
      revenue: 50.0,
      ebitda: 4.0,
      ebitdaMargin: 8.0,
      multiple: 5.0,
      enterpriseValue: 20.0,
      netDebt: 12.0,
    },
    exit: {
      revenue: 60.0,
      ebitda: 6.6,
      ebitdaMargin: 11.0,
      multiple: 6.5,
      enterpriseValue: 42.9,
      netDebt: 4.0,
    },
    assumptions: {
      revenueCAGR: 3.7,
      marginExpansion: 300,
      multipleExpansion: 1.5,
      debtPaydown: 8,
      holdPeriod: 5,
    },
    sliderRanges: {
      revenueCAGR: { min: 0, max: 15, step: 0.5 },
      marginExpansion: { min: 0, max: 500, step: 25 },
      multipleExpansion: { min: 0, max: 3, step: 0.25 },
      debtPaydown: { min: 0, max: 12, step: 0.5 },
    },
    exerciseTarget: {
      moic: 5.5,
      prompt: "The plan case delivers about 4.9x. Push it to 5.5x without assuming more than 300 bps of margin expansion, the realistic ceiling for a pass-through distributor. What closes the gap?",
      hint: "With margin capped at 300 bps, growth has to do it: 6.5% revenue CAGR at the plan's exit multiple and paydown gets you to about 5.6x. Every extra dollar of revenue now earns the higher margin.",
      constraints: { marginExpansion: 300 },
      solution: { revenueCAGR: 6.5, marginExpansion: 300, multipleExpansion: 1.5, debtPaydown: 8 },
    },
  },

  // -- 4. SaaS MULTIPLE EXPANSION --------------------------------------
  {
    id: "saas-multiple-expansion",
    label: "SaaS Multiple Expansion",
    thesis: "Grow ARR and stickiness; earn a re-rating on top of the growth",
    description:
      "A TrueNorth-sized software business bought in a negotiated deal can price at about 8x EBITDA, the bottom of the 8-12x rule-of-thumb range. At $45M of revenue with a rule-of-40 profile, buyers pay the top of that range (or price off ARR outright). Grow the business 3x through GTM investment and NRR expansion, and the multiple re-rates with scale, stickiness, and process maturity.",
    companyId: "truenorth-saas",
    relatedQuestions: [
      { companyId: "truenorth-saas", questionId: "truenorth-saas-q3" },
      { companyId: "truenorth-saas", questionId: "truenorth-saas-q6" },
    ],
    keyLesson:
      "In SaaS the re-rating is a return driver in its own right: here four turns of multiple are worth $45M, about 40% of the equity gain. But growth still does the bigger share, and the re-rating only shows up if the growth does. Model both explicitly.",
    entry: {
      revenue: 15.0,
      ebitda: 3.0,
      ebitdaMargin: 20.0,
      multiple: 8.0,
      enterpriseValue: 24.0,
      netDebt: 2.0,
    },
    exit: {
      revenue: 45.0,
      ebitda: 11.25,
      ebitdaMargin: 25.0,
      multiple: 12.0,
      enterpriseValue: 135.0,
      netDebt: 0.0,
    },
    assumptions: {
      revenueCAGR: 24.6,
      marginExpansion: 500,
      multipleExpansion: 4.0,
      debtPaydown: 2,
      holdPeriod: 5,
    },
    sliderRanges: {
      revenueCAGR: { min: 10, max: 40, step: 1 },
      marginExpansion: { min: 0, max: 1000, step: 25 },
      multipleExpansion: { min: 0, max: 6, step: 0.25 },
      debtPaydown: { min: 0, max: 2, step: 0.25 },
    },
    exerciseTarget: {
      moic: 7.5,
      prompt: "The plan case delivers about 6.1x. Push to 7.5x without taking multiple expansion beyond the plan's 4 turns. Can fundamentals alone close the gap?",
      hint: "SaaS rewards margin discipline. Push margin expansion to +700 bps (27%) and revenue CAGR to 28% and you get to about 7.6x without touching the exit multiple.",
      constraints: { multipleExpansion: 4 },
      solution: { revenueCAGR: 28, marginExpansion: 700, multipleExpansion: 4.0, debtPaydown: 2 },
    },
  },

  // -- 5. CASH COW / DEBT PAYDOWN --------------------------------------
  {
    id: "cash-cow-deleveraging",
    label: "Cash Cow (Debt Paydown Play)",
    thesis: "Buy a mature, slow-growing cash flow with heavy leverage; pay it down",
    description:
      "The classic 1980s LBO, run on a hypothetical steady operator, not Apex as it stands (see 3D). Buy at 5x EBITDA with 3.5x of debt and 1.5x of equity. Growth is almost flat. The business throws off cash year after year, which goes to debt service. The limit is what the business earns: on ~$4.5M of average EBITDA, interest near 9%, taxes, and ~$1.5M of maintenance capex leave a bit over $1M a year, so the plan retires $6M over five years, not the whole $14M.",
    companyId: "apex-logistics",
    relatedQuestions: [
      { companyId: "apex-logistics", questionId: "apex-logistics-q3" },
      { companyId: "apex-logistics", questionId: "apex-logistics-q4" },
    ],
    keyLesson:
      "Leverage is a return amplifier. A mature, unexciting business with 70% debt financing can still deliver about 3x, and debt paydown is the largest single driver. But paydown is capped by free cash flow, and at 3.5x of debt there is little room for a bad year. This is why boring, steady, low-capex cash flows make the best LBOs.",
    entry: {
      revenue: 40.0,
      ebitda: 4.0,
      ebitdaMargin: 10.0,
      multiple: 5.0,
      enterpriseValue: 20.0,
      netDebt: 14.0,
    },
    exit: {
      revenue: 42.0,
      ebitda: 5.0,
      ebitdaMargin: 11.9,
      multiple: 5.5,
      enterpriseValue: 27.5,
      netDebt: 8.0,
    },
    assumptions: {
      revenueCAGR: 1.0,
      marginExpansion: 190,
      multipleExpansion: 0.5,
      debtPaydown: 6,
      holdPeriod: 5,
    },
    sliderRanges: {
      revenueCAGR: { min: -5, max: 10, step: 0.5 },
      marginExpansion: { min: -200, max: 400, step: 25 },
      multipleExpansion: { min: -1, max: 2, step: 0.25 },
      debtPaydown: { min: 0, max: 8, step: 0.5 },
    },
    exerciseTarget: {
      moic: 4.0,
      prompt: "This plan hits about 3.25x. Get to 4x without growing the top line by more than 3% CAGR or paying down more debt than the cash allows ($7M). How?",
      hint: "Debt paydown is the base, but cash caps it. One route: 3% growth, +250 bps of margin, the plan's half turn of multiple, and $7M of paydown (the extra EBITDA funds the extra $1M) gets you to about 4.1x.",
      constraints: { revenueCAGR: 3, debtPaydown: 7 },
      solution: { revenueCAGR: 3, marginExpansion: 250, multipleExpansion: 0.5, debtPaydown: 7 },
    },
  },

  // -- 6. DISTRESSED OPS TURNAROUND ------------------------------------
  {
    id: "distressed-turnaround",
    label: "Distressed Ops Turnaround",
    thesis: "Buy cheap at a distressed multiple; stabilize and re-rate",
    description:
      "The construction business is underearning on legacy management. You acquire at a distressed multiple (4x), spend 12-18 months professionalizing ops, fixing bid discipline, and tightening SG&A. As the business stabilizes, it re-rates to a normal multiple. Big returns from multiple expansion at the exit, but only if the operational fix actually takes.",
    companyId: "ironclad-construction",
    relatedQuestions: [
      { companyId: "ironclad-construction", questionId: "ironclad-construction-q3" },
      { companyId: "ironclad-construction", questionId: "ironclad-construction-q6" },
    ],
    keyLesson:
      "Distressed buys earn their return at exit, not during the hold. You pay a low multiple because the business is broken; you get the multiple expansion only after you fix it. If the fix fails, the multiple stays low and the return is mediocre.",
    entry: {
      revenue: 50.0,
      ebitda: 4.0,
      ebitdaMargin: 8.0,
      multiple: 4.0,
      enterpriseValue: 16.0,
      netDebt: 6.0,
    },
    exit: {
      revenue: 60.0,
      ebitda: 7.8,
      ebitdaMargin: 13.0,
      multiple: 6.0,
      enterpriseValue: 46.8,
      netDebt: 2.0,
    },
    assumptions: {
      revenueCAGR: 3.7,
      marginExpansion: 500,
      multipleExpansion: 2.0,
      debtPaydown: 4,
      holdPeriod: 5,
    },
    sliderRanges: {
      revenueCAGR: { min: 0, max: 15, step: 0.5 },
      marginExpansion: { min: 0, max: 800, step: 25 },
      multipleExpansion: { min: 0, max: 4, step: 0.25 },
      debtPaydown: { min: 0, max: 6, step: 0.5 },
    },
    exerciseTarget: {
      moic: 5.0,
      prompt: "The plan delivers about 4.5x. Push to 5x. What does the distressed opportunity reward most?",
      hint: "Margin is the lever that closes the gap without asking the exit market for more. Hold the plan's 2 turns of multiple and $4M of paydown, lift revenue CAGR to 5% and margin expansion to +575 bps, and you get to about 5.06x.",
      solution: { revenueCAGR: 5, marginExpansion: 575, multipleExpansion: 2.0, debtPaydown: 4 },
    },
  },

  // -- 7. GROWTH EQUITY / MINIMAL LEVERAGE -----------------------------
  {
    id: "growth-equity",
    label: "Growth Equity (Minimal Leverage)",
    thesis: "High-quality asset, pay a premium, use growth equity structure",
    description:
      "A Precision-like specialty manufacturer, but a larger shop than Precision CNC: $5M of EBITDA on $15M of revenue (33% margin). Buying at 7x is the top of the 4-7x manufacturing range, against ~5x in the Precision case, a premium only quality justifies. Minimal debt, minimal financial engineering. The return comes from riding an excellent operator's organic growth plus a market re-rating as the business scales.",
    companyId: "precision-manufacturing",
    relatedQuestions: [
      { companyId: "precision-manufacturing", questionId: "precision-manufacturing-q2" },
      { companyId: "precision-manufacturing", questionId: "precision-manufacturing-q4" },
    ],
    keyLesson:
      "Quality businesses trade at premium multiples for a reason. Growth equity sacrifices leverage-driven returns in exchange for lower risk and higher-quality cash flows. The MOIC is lower (2.5-3x is realistic), but the probability of achieving it is much higher.",
    entry: {
      revenue: 15.0,
      ebitda: 5.0,
      ebitdaMargin: 33.3,
      multiple: 7.0,
      enterpriseValue: 35.0,
      netDebt: 2.0,
    },
    exit: {
      revenue: 28.0,
      ebitda: 10.0,
      ebitdaMargin: 35.7,
      multiple: 9.0,
      enterpriseValue: 90.0,
      netDebt: 0.0,
    },
    assumptions: {
      revenueCAGR: 13.3,
      marginExpansion: 240,
      multipleExpansion: 2.0,
      debtPaydown: 2,
      holdPeriod: 5,
    },
    sliderRanges: {
      revenueCAGR: { min: 5, max: 25, step: 0.5 },
      marginExpansion: { min: -200, max: 500, step: 25 },
      multipleExpansion: { min: 0, max: 4, step: 0.25 },
      debtPaydown: { min: 0, max: 2, step: 0.25 },
    },
    exerciseTarget: {
      moic: 3.5,
      prompt: "This quality business delivers about 2.7x in the plan case. Can you hit 3.5x without taking multiple expansion beyond the plan's 2 turns? What is the honest way to get there?",
      hint: "Quality businesses do not leverage up, and 9x is already a full price for a machine shop, so the honest route is growth: about 20% revenue CAGR at the plan's margin and multiple gets you to about 3.6x. In practice that means paying for new capacity.",
      constraints: { multipleExpansion: 2 },
      solution: { revenueCAGR: 20, marginExpansion: 240, multipleExpansion: 2.0, debtPaydown: 2 },
    },
  },
];

export const BRIDGE_SCENARIO_IDS = BRIDGE_SCENARIOS.map((s) => s.id);
