export const DIFFICULTY_LABELS = { 1: "Beginner", 2: "Intermediate", 3: "Advanced" };

export const COMPANIES = [
  {
    id: "summit-hvac",
    difficulty: 1,
    name: "Summit Mechanical Services",
    industry: "HVAC / Mechanical Services",
    description: "Commercial HVAC installation and service provider serving the Southeast US. Founded 2008 by a former Carrier technician. 127 employees, 3 branch locations.",
    revenue: 32.5,
    context: "Owner looking to retire in 2-3 years. Recurring service contracts represent growing share of revenue.",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [28.1, 32.5],
      cogs: [18.3, 20.8],
      grossProfit: [9.8, 11.7],
      sgaExpense: [5.2, 5.3],
      ownerComp: [1.8, 2.0],
      depreciation: [0.9, 1.1],
      amortization: [0.1, 0.1],
      interestExpense: [0.3, 0.3],
      otherIncome: [0.1, 0.2],
      netIncome: [1.6, 3.1],
      addBacks: { ownerPerks: 0.4, oneTimeExpenses: 0.3, aboveMarketRent: 0.2 }
    },
    balanceSheet: {
      cash: 1.8, ar: 4.2, inventory: 0.8, otherCurrentAssets: 0.3,
      ppe: 3.5, goodwill: 0, otherLtAssets: 0.2,
      ap: 2.1, currentDebt: 0.5, accruedExpenses: 1.2,
      ltDebt: 2.8, otherLtLiabilities: 0.4, equity: 3.8
    },
    cashFlow: {
      netIncome: 3.1, da: 1.2, changeWc: -0.4, capex: -1.5,
      debtPayments: -0.6, distributions: -1.0
    },
    keyMetrics: {
      ebitda: 4.6, adjustedEbitda: 5.5, ebitdaMargin: 14.2, adjustedEbitdaMargin: 16.9,
      grossMargin: 36.0, revenueGrowth: 15.7,
      recurringRevenuePct: 35, customerConcentration: 12,
      employeeCount: 127, avgRevenuePerEmployee: 0.256
    },
    redFlags: ["Owner cost of $2.4M ($2.0M comp plus $0.4M perks) is far above a hired GM. It flatters the normalized number and masks the true cost structure", "Revenue growth outpacing SGA growth -- is this sustainable or under-investing?"],
    greenFlags: ["35% recurring revenue from service contracts", "Low customer concentration at 12%", "Strong revenue growth at 15.7%", "Healthy gross margins for HVAC services"],
    questions: [
      {
        id: "summit-hvac-q1",
        q: "What is Summit's adjusted EBITDA margin? Enter a percentage, then use your work to say how it compares with the 12-18% typical for HVAC service companies.",
        hint: "Add back owner perks ($0.4M), one-time expenses ($0.3M), and above-market rent ($0.2M) to the $4.6M reported EBITDA, then divide by $32.5M revenue",
        answer: "Adjusted EBITDA margin is 16.9%: $4.6M reported EBITDA + $0.9M add-backs = $5.5M, on $32.5M revenue. That is in the upper part of the 12-18% range for HVAC services and suggests good operational efficiency. The reported margin is 14.2%, so 2.7 points of the story rest on add-backs you still have to prove.",
        type: "metric",
        expected: { value: 16.9, unit: "%", label: "Adjusted EBITDA margin" }
      },
      {
        id: "summit-hvac-q2",
        q: "The owner takes $2M in compensation plus $400K in perks. Replace them with a GM at $250K and accept the one-time ($0.3M) and rent ($0.2M) add-backs. What is fully normalized adjusted EBITDA, in $M?",
        hint: "Owner cost is $2.4M and the GM costs $0.25M, so the owner add-back is $2.15M (the $0.4M of perks is already inside it). Then add the $0.3M one-time and $0.2M rent add-backs to the $4.6M reported EBITDA.",
        answer: "Fully normalized adjusted EBITDA is $7.25M: $4.6M reported EBITDA + $2.15M excess owner cost ($2.4M comp and perks less a $250K GM) + $0.3M one-time + $0.2M rent, a ~22.3% margin. Do not count the $0.4M of perks twice; it is already in the $2.15M. In practice, buyers underwrite somewhere between the clean $5.5M and the fully normalized $7.25M, because the owner comp add-back is negotiated, not automatic, and a $250K GM may not really replace a founder.",
        type: "adjustment",
        expected: { value: 7.25, unit: "$M", label: "Fully normalized adjusted EBITDA" }
      },
      {
        id: "summit-hvac-q3",
        q: "At 6x the $5.5M adjusted EBITDA (typical for HVAC services), what is Summit worth to its shareholders? Enter the equity value, in $M, and show the enterprise value in your work.",
        hint: "EV = EBITDA x multiple. Equity = EV - net debt. Net debt = total debt - cash. Show your work for both.",
        answer: "EV = $5.5M adjusted EBITDA x 6 = $33M. Net debt = total debt - cash = ($0.5M current debt + $2.8M long-term debt) - $1.8M cash = $1.5M. Equity value = EV - net debt = $33M - $1.5M = $31.5M. If you used the more aggressive $7.25M adjusted EBITDA (with full owner-cost normalization to a $250K GM replacement), EV = $43.5M and equity = ~$42.0M. The takeaway: the choice of EBITDA matters as much as the multiple, so always state which EBITDA you are using.",
        type: "valuation",
        expected: { value: 31.5, unit: "$M", label: "Equity value", bands: { exact: 0.3, close: 1, off: 3 } }
      },
      {
        id: "summit-hvac-q4",
        q: "What's the biggest risk you see in this business, and what would you investigate in due diligence?",
        hint: "Think about key-person risk, customer concentration, revenue quality, and the growth trajectory",
        answer: "Key-person risk is the #1 concern -- the founder IS the business and costs it $2.4M a year in comp and perks. Key DD questions: How dependent are customer relationships on the owner? Is the management team capable of operating independently? Are the service contracts transferable? Also worth investigating: is the 15.7% revenue growth organic or from new contracts that may not repeat?",
        type: "risk",
        keywords: ["key-person risk", "owner dependency", "management team", "service contracts", "organic growth", "customer relationships"]
      }
    ]
  },
  {
    id: "coastal-foods",
    difficulty: 2,
    name: "Coastal Fresh Foods",
    industry: "Food Distribution",
    description: "Regional specialty food distributor serving restaurants, hotels, and grocery chains in the Mid-Atlantic. Founded 1995, second-generation family business. 85 employees, 2 warehouses.",
    revenue: 48.2,
    context: "Second-gen owner wants to grow but lacks capital. Margins have been compressed by rising transportation costs. Considering PE partnership.",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [45.8, 48.2],
      cogs: [36.6, 39.0],
      grossProfit: [9.2, 9.2],
      sgaExpense: [5.8, 6.3],
      ownerComp: [0.9, 0.9],
      depreciation: [1.1, 2.1],
      amortization: [0.0, 0.0],
      interestExpense: [0.5, 0.6],
      otherIncome: [0.0, 0.9],
      netIncome: [0.9, 0.2],
      addBacks: { ownerPerks: 0.2, oneTimeExpenses: 0.8, aboveMarketRent: 0.0 }
    },
    balanceSheet: {
      cash: 0.4, ar: 6.8, inventory: 3.2, otherCurrentAssets: 0.2,
      ppe: 5.5, goodwill: 0, otherLtAssets: 0.3,
      ap: 5.1, currentDebt: 1.2, accruedExpenses: 0.8,
      ltDebt: 4.8, otherLtLiabilities: 0.3, equity: 4.2
    },
    cashFlow: {
      netIncome: 0.2, da: 2.1, changeWc: -1.1, capex: -0.8,
      debtPayments: -0.5, distributions: -0.3
    },
    keyMetrics: {
      ebitda: 2.9, adjustedEbitda: 3.9, ebitdaMargin: 6.0, adjustedEbitdaMargin: 8.1,
      grossMargin: 19.1, revenueGrowth: 5.2,
      recurringRevenuePct: 60, customerConcentration: 22,
      employeeCount: 85, avgRevenuePerEmployee: 0.567
    },
    redFlags: ["Gross margin compressed 100bps YoY (20.1% to 19.1%) despite 5% revenue growth -- cost pass-through issues", "Net income dropped 78% ($0.9M to $0.2M)", "Working capital consumed $1.1M of cash in 2025. Only one balance sheet was provided, so you cannot see whether AR, inventory, or payables drove it. Ask for the 2024 balance sheet", "Customer concentration at 22% -- who is this?", "Low cash position ($0.4M) for a $48M revenue business", "Other income of $0.9M in 2025 (vs $0 in 2024) sits inside reported EBITDA. What is it and does it recur?", "Depreciation doubled YoY ($1.1M to $2.1M) against only $0.8M of capex. Useful-life change, catch-up, or error?"],
    greenFlags: ["60% recurring revenue from contracted accounts", "Revenue per employee of $567K is decent for distribution", "Steady top-line growth", "Asset-light potential if warehouses are leased"],
    questions: [
      {
        id: "coastal-foods-q1",
        q: "Revenue grew 5.2% but net income dropped 78%. What's happening here and where would you dig in?",
        hint: "Walk every line from 2024 to 2025: gross profit, SGA, D&A, interest, and other income. One line moved in the company's favor. What would net income have been without it?",
        answer: "Bridge the $0.7M drop line by line. Gross profit was flat at $9.2M despite $2.4M more revenue, because COGS grew by the same $2.4M (gross margin 20.1% to 19.1%). SGA grew $0.5M (8.6% vs 5.2% revenue growth). D&A rose $1.0M ($1.1M to $2.1M). Interest rose $0.1M. That is $1.6M of damage, partly hidden by $0.9M of new other income: -0.5 - 1.0 - 0.1 + 0.9 = -$0.7M. Without the other income Coastal lost $0.7M. So there are three separate issues: (1) margin compression from input costs not passed through to customers, (2) SGA growing faster than sales, where some of the $0.8M of claimed one-time costs may sit, and (3) a D&A jump that is non-cash but unexplained against $0.8M of capex. D&A does not touch EBITDA; the first two do. First DD questions: what do the major customer contracts say about repricing, what is the other income, and what is behind the depreciation?",
        type: "diagnostic",
        keywords: ["gross margin", "margin compression", "COGS", "input costs", "SGA growth", "depreciation", "other income", "contract terms", "repricing"]
      },
      {
        id: "coastal-foods-q2",
        q: "The business has $6.8M in AR on $48.2M revenue. What is the DSO, in days? Use your work to say whether it is concerning.",
        hint: "DSO = (AR / Revenue) x 365. Compare to industry standard of 30-45 days for food distribution.",
        answer: "DSO = ($6.8M / $48.2M) x 365 = 51.5 days. This is above the industry standard of 30-45 days. Could indicate collection issues, customer payment terms that are too generous, or a concentration of AR with a few slow-paying customers. In DD, you'd want an AR aging schedule and to understand if that 22% customer concentration is also the slow payer.",
        type: "metric",
        expected: { value: 51.5, unit: "days", label: "Days sales outstanding" }
      },
      {
        id: "coastal-foods-q3",
        q: "A PE firm buys Coastal at 5x the CIM's $3.9M adjusted EBITDA, then improves gross margin by 200 bps through pricing and procurement with SGA flat. At the same 5x multiple, what is the new enterprise value, in $M?",
        hint: "200 bps on $48.2M revenue = incremental gross profit. Flow that through to EBITDA assuming fixed SGA, then apply 5x.",
        answer: "The new enterprise value is $24.3M. 200 bps improvement = $48.2M x 0.02 = $964K incremental gross profit. If SGA stays flat, that flows straight to EBITDA: $3.9M + $0.96M = $4.86M. At 5x, EV goes from $19.5M to $24.3M, $4.8M of value from margin alone with no multiple expansion. This is the classic PE playbook for distribution businesses. Two cautions: the $4.8M gain holds only if customers accept the price, and the $19.5M starting point rests on the CIM's $3.9M, which includes $0.9M of other income. On the $3.0M QoE base (see q5 and lesson 4B) the same math is $15.0M to $19.8M.",
        type: "valuation",
        expected: { value: 24.3, unit: "$M", label: "New enterprise value" }
      },
      {
        id: "coastal-foods-q4",
        q: "Would you pursue this deal? What's your 30-second investment thesis -- or why would you pass?",
        hint: "Consider: margin profile, growth potential, risks, and what a PE firm could actually improve",
        answer: "It's a qualified yes with a clear thesis: recurring revenue base + fixable margin problem = classic PE value creation opportunity. The thesis is: (1) reprice contracts to pass through input cost increases, (2) optimize procurement/logistics to recover 150-200 bps of gross margin, (3) reduce customer concentration, (4) potentially bolt-on smaller regional distributors. The risk is that the margin compression may be structural (competitive dynamics) rather than fixable. Price discipline matters as much as the thesis: $0.9M of other income sits inside the $3.9M of adjusted EBITDA, so underwrite ~$3.0M until it is proven to recur. DD focus: contract terms, competitive landscape, and whether that top customer has alternatives.",
        type: "thesis",
        keywords: ["recurring revenue", "margin improvement", "repricing", "procurement", "bolt-on", "customer concentration", "competitive dynamics"]
      },
      {
        id: "coastal-foods-q5",
        q: "The seller's CIM claims $3.9M in adjusted EBITDA ($2.9M reported + $1.0M add-backs). Something inside that reported EBITDA does not belong there. Find it, quantify the impact, and state what else in the financials you would demand support for.",
        hint: "EBITDA is built up from net income, so everything in net income rides along, including things that are not operating earnings. Also compare D&A to capex.",
        answer: "The $2.9M reported EBITDA contains $0.9M of other income that appeared in 2025 (zero in 2024). Because EBITDA is built from net income, that non-operating gain rode in without ever being added back. Strip it: operating EBITDA is $2.0M. Add the $1.0M of legitimate add-backs and QoE-adjusted EBITDA is roughly $3.0M, not the $3.9M claimed. At 5x that is $15.0M of enterprise value against $19.5M implied, a $4.5M price gap from one line. Separately, depreciation doubled ($1.1M to $2.1M) against only $0.8M of capex, which is unexplained and demands the fixed asset register even though it does not move EBITDA. Demand support for: the composition of the $0.9M other income and whether it recurs, the fixed asset register behind the D&A jump, monthly P&L and proof of cash, and the prior-year history of the 'one-time' add-backs. Price off $3.0M, not $3.9M.",
        type: "diagnostic",
        keywords: ["other income", "one-time gain", "quality of earnings", "QoE", "$3.0M", "fixed asset register", "proof of cash", "depreciation"]
      }
    ]
  },
  {
    id: "precision-manufacturing",
    difficulty: 2,
    name: "Precision CNC Solutions",
    industry: "Contract Manufacturing / CNC Machining",
    description: "Precision CNC machining shop serving aerospace, medical device, and industrial customers. Founded 2001, owner-operator with deep technical expertise. 45 employees, single facility.",
    revenue: 12.8,
    context: "Highly profitable niche manufacturer. Owner wants to scale but constrained by facility capacity and his own bandwidth. ISO 13485 and AS9100 certified.",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [11.2, 12.8],
      cogs: [6.5, 7.3],
      grossProfit: [4.7, 5.5],
      sgaExpense: [1.8, 1.3],
      ownerComp: [1.2, 0.7],
      depreciation: [0.6, 0.7],
      amortization: [0.0, 0.0],
      interestExpense: [0.2, 0.2],
      otherIncome: [0.0, 0.1],
      netIncome: [0.9, 2.7],
      addBacks: { ownerPerks: 0.3, oneTimeExpenses: 0.1, aboveMarketRent: 0.15 }
    },
    balanceSheet: {
      cash: 0.9, ar: 2.1, inventory: 0.6, otherCurrentAssets: 0.1,
      ppe: 4.8, goodwill: 0, otherLtAssets: 0.8,
      ap: 0.8, currentDebt: 0.3, accruedExpenses: 0.5,
      ltDebt: 1.8, otherLtLiabilities: 0.2, equity: 5.7
    },
    cashFlow: {
      netIncome: 2.7, da: 0.7, changeWc: -0.3, capex: -1.2,
      debtPayments: -0.4, distributions: -0.8
    },
    keyMetrics: {
      ebitda: 3.6, adjustedEbitda: 4.15, ebitdaMargin: 28.1, adjustedEbitdaMargin: 32.4,
      grossMargin: 43.0, revenueGrowth: 14.3,
      recurringRevenuePct: 45, customerConcentration: 28,
      employeeCount: 45, avgRevenuePerEmployee: 0.284
    },
    redFlags: ["28% customer concentration -- likely one aerospace OEM", "Owner IS the technical expertise -- extreme key-person risk", "CapEx heavy ($1.2M on $12.8M revenue = 9.4%) -- CNC equipment is expensive", "Single facility = single point of failure", "SG&A fell 28% ($1.8M to $1.3M) and owner comp fell 42% ($1.2M to $0.7M) while revenue grew 14%. Those two lines are $1.0M of the $1.9M EBITDA jump ($1.7M to $3.6M). Real savings, or costs deferred and moved ahead of a sale?"],
    greenFlags: ["43% gross margins are exceptional for manufacturing", "ISO 13485 + AS9100 certifications are significant barriers to entry", "32.4% adjusted EBITDA margin is elite, if the 2025 cost cuts hold (reported EBITDA margin was 15.2% in 2024)", "14.3% organic revenue growth"],
    questions: [
      {
        id: "precision-manufacturing-q1",
        q: "Precision's gross margin is 43% -- almost unheard of in manufacturing. What explains this, and is it sustainable?",
        hint: "Think about what drives margins in contract manufacturing: certifications, complexity, competition, customer switching costs",
        answer: "The 43% gross margin reflects extreme specialization: aerospace and medical device machining requires expensive certifications (AS9100, ISO 13485), tight tolerances, and validated processes. Customers can't easily switch vendors because re-qualification takes months. This creates pricing power. It's sustainable as long as: (1) certifications are maintained, (2) technical talent stays, and (3) they don't commoditize by chasing lower-margin work to fill capacity.",
        type: "diagnostic",
        keywords: ["certifications", "switching costs", "pricing power", "specialization", "barriers to entry", "talent retention"]
      },
      {
        id: "precision-manufacturing-q2",
        q: "Buyers of capital-heavy businesses look at EBITDA less maintenance CapEx. CapEx was $1.2M (9.4% of revenue). Using depreciation as the proxy for maintenance, what is Precision's adjusted EBITDA less maintenance CapEx, in $M?",
        hint: "Depreciation is $0.7M, so treat $0.7M of the $1.2M as maintenance and the rest as growth. Start from $4.15M adjusted EBITDA.",
        answer: "Adjusted EBITDA less maintenance CapEx is $3.45M ($4.15M - $0.7M). Depreciation of $0.7M against CapEx of $1.2M suggests about $0.7M is maintenance and $0.5M is growth (new machines to add capacity). This is a pre-tax proxy for cash earnings, not free cash flow: unlevered FCF would also take out cash taxes, working capital, and the growth CapEx. Why it matters: a buyer paying 5x adjusted EBITDA ($20.8M) is really paying 6.0x EBITDA less maintenance CapEx, and if all $1.2M turns out to be maintenance the figure drops to $2.95M and the price is 7.0x. In DD, test the split with the asset register and machine ages. Depreciation is only a proxy, and it understates replacement cost for older equipment.",
        type: "adjustment",
        expected: { value: 3.45, unit: "$M", label: "Adjusted EBITDA less maintenance CapEx" }
      },
      {
        id: "precision-manufacturing-q3",
        q: "The 28% customer concentration is a red flag. How would you structure deal protections around this?",
        hint: "Think about escrows, earnouts, customer contract terms, and what happens if that customer leaves",
        answer: "Several options: (1) Earnout tied to retention of that customer post-close, (2) Escrow holdback that releases over 12-24 months if revenue from that customer stays above a threshold, (3) Require the owner to stay on for a transition period and actively relationship-manage that account, (4) In DD, verify the length and terms of the supply agreement -- is it a long-term contract or purchase-order-based? A 28% customer who buys on POs with no contract is very different from one locked into a 3-year supply agreement.",
        type: "risk",
        keywords: ["earnout", "escrow", "customer retention", "contract terms", "transition period", "purchase orders"]
      },
      {
        id: "precision-manufacturing-q4",
        q: "If you were pitching this deal to investors, what's your 60-second thesis and how do you address the key-person risk?",
        hint: "Focus on the moat (certifications), growth opportunity, and a realistic plan for de-risking the owner dependency",
        answer: "Thesis: Precision CNC is a high-margin, certification-moated manufacturer with 14% organic growth, operating at capacity. First prove the earnings: EBITDA went from $1.7M to $3.6M in one year, and $1.0M of that came from lower SG&A and owner comp, not growth. If the QoE holds, the play is: (1) invest in facility expansion to unlock pent-up demand, (2) hire a technical director and COO to de-risk the owner dependency over 18 months, (3) diversify the customer base by targeting adjacent regulated industries (defense, energy), (4) potential add-on acquisitions of smaller shops for their customer books and machinists. Address key-person risk head-on: owner rolls equity and stays for 2-3 years in a technical advisory role while we build the management layer. Target: 2.5-3x MOIC in 4-5 years through a combination of EBITDA growth and multiple expansion.",
        type: "thesis",
        keywords: ["certification moat", "facility expansion", "key-person risk", "management layer", "customer diversification", "add-on acquisitions", "equity rollover"]
      }
    ]
  },
  {
    id: "bright-dental",
    difficulty: 1,
    name: "BrightSmile Dental Partners",
    industry: "Healthcare Services / Dental",
    description: "Multi-location dental practice group with 5 offices across suburban markets. Founded 2015 through a single practice acquisition, expanded via de novo and acquisition. 62 employees, 8 dentists.",
    revenue: 9.8,
    context: "Fast-growing dental roll-up reaching a scale inflection point. Founder (a former dental practice management consultant) is non-clinical -- a pure operator model with employed dentists.",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [7.4, 9.8],
      cogs: [3.4, 4.4],
      grossProfit: [4.0, 5.4],
      sgaExpense: [2.5, 3.4],
      ownerComp: [0.4, 0.5],
      depreciation: [0.4, 0.5],
      amortization: [0.2, 0.3],
      interestExpense: [0.3, 0.4],
      otherIncome: [0.1, 0.4],
      netIncome: [0.3, 0.7],
      addBacks: { ownerPerks: 0.1, oneTimeExpenses: 0.5, aboveMarketRent: 0.0 }
    },
    balanceSheet: {
      cash: 0.6, ar: 1.4, inventory: 0.3, otherCurrentAssets: 0.2,
      ppe: 2.8, goodwill: 3.2, otherLtAssets: 0.5,
      ap: 0.7, currentDebt: 0.8, accruedExpenses: 0.6,
      ltDebt: 4.2, otherLtLiabilities: 0.3, equity: 2.4
    },
    cashFlow: {
      netIncome: 0.7, da: 0.8, changeWc: -0.2, capex: -0.6,
      debtPayments: -0.5, distributions: -0.2
    },
    keyMetrics: {
      ebitda: 1.9, adjustedEbitda: 2.5, ebitdaMargin: 19.4, adjustedEbitdaMargin: 25.5,
      grossMargin: 55.1, revenueGrowth: 32.4,
      recurringRevenuePct: 70, customerConcentration: 3,
      employeeCount: 62, avgRevenuePerEmployee: 0.158
    },
    redFlags: ["$3.2M goodwill on balance sheet from acquisitions -- overpay risk?", "SGA grew 36% vs 32% revenue growth -- overhead creeping", "Leverage: $5.0M total debt on $2.5M adjusted EBITDA = 2.0x", "32% revenue growth includes inorganic (acquisitions) -- what's organic?", "One-time expenses of $500K -- what are these? Acquisition costs they want to add back?", "Other income of $0.4M (up from $0.1M) sits inside EBITDA. Strip it and operating EBITDA is $1.5M, adjusted $2.1M, and leverage is 2.4x rather than 2.0x"],
    greenFlags: ["55% gross margins typical of high-quality dental", "70% recurring patient revenue", "3% customer concentration -- highly diversified patient base", "Non-clinical founder model is scalable", "Dental is recession-resistant"],
    questions: [
      {
        id: "bright-dental-q1",
        q: "Revenue grew 32.4% but how much is organic vs. acquisition-driven? Why does this distinction matter enormously for valuation?",
        hint: "Think about what a buyer is really paying for. Organic growth compounds; acquired growth costs money to buy. If they bought a $1.5M practice, how does the closing date change the split?",
        answer: "This is critical. Revenue grew $2.4M on a $7.4M base. Suppose they bought a practice with $1.5M of annual revenue. If it closed mid-year it contributed about $0.75M, so organic growth is ($2.4M - $0.75M) / $7.4M = ~22%. If it closed on January 1 it contributed the full $1.5M, and organic growth is only ~12%. Same headline, very different business, which is why the closing date matters as much as the size. A buyer valuing this at 10-12x EBITDA (typical for dental roll-ups at scale; 6-8x at BrightSmile's size) needs to know: am I paying for a growth machine or for purchased revenue? Organic growth = higher quality and commands a higher multiple. In DD, you'd want same-store revenue growth by location and a waterfall showing what revenue each acquisition contributed and when.",
        type: "diagnostic",
        keywords: ["organic growth", "same-store growth", "acquisition-driven", "inorganic", "growth quality", "revenue waterfall"]
      },
      {
        id: "bright-dental-q2",
        q: "They want to add back $500K of 'one-time expenses.' Diligence shows these are deal and integration costs that recur with every acquisition, so you disallow all of it and accept only the $100K of owner perks. What is adjusted EBITDA, in $M?",
        hint: "Start from $1.9M reported EBITDA, not the $2.5M the seller presents. In a roll-up, 'one-time' acquisition costs are part of the model if growth depends on more acquisitions.",
        answer: "Adjusted EBITDA is $2.0M ($1.9M reported + $0.1M owner perks), against $2.5M presented. At 8x that $500K is worth $4.0M of price. High skepticism is right: in a company whose strategy IS acquisitions, deal and integration costs are arguably the cost of doing business. You'd ask: (1) Break out the $500K, invoice by invoice. (2) How many acquisitions are planned in the next 2 years? (3) What were 'one-time' costs in 2024? If the answer is also $300-500K, it is not one-time. A fair compromise is to allow costs of closed deals that a buyer would not repeat and disallow the integration run-rate. Then keep going: $0.4M of other income is still inside that $2.0M, and stripping it leaves $1.6M.",
        type: "adjustment",
        expected: { value: 2, unit: "$M", label: "Adjusted EBITDA after disallowing the add-back" }
      },
      {
        id: "bright-dental-q3",
        q: "With $5M in debt and $2.5M adjusted EBITDA, leverage is 2.0x. For a dental roll-up seeking PE capital to accelerate growth, is this comfortable?",
        hint: "Healthcare services can typically support 3-4x leverage. But consider the growth stage and cash flow stability.",
        answer: "2.0x leverage is actually conservative for a dental roll-up with 70% recurring revenue. Dental practices are famously predictable cash flow businesses -- patients come back every 6 months. Most PE-backed dental platforms operate at 3-4x leverage comfortably. The question is whether adding leverage to fund acquisitions makes sense given the 25.5% EBITDA margin and cash flow profile. With $2.5M EBITDA and a target of 3.5x, they could support ~$8.75M in debt -- an additional $3.75M of acquisition firepower. But a lender will size to its own EBITDA: strip the $0.4M of other income and adjusted EBITDA is $2.1M, today's leverage is 2.4x, and 3.5x supports only ~$7.35M, or $2.35M of new debt.",
        type: "risk",
        keywords: ["leverage capacity", "recurring revenue", "cash flow stability", "acquisition firepower", "debt service coverage", "roll-up leverage"]
      },
      {
        id: "bright-dental-q4",
        q: "A PE firm offers to invest $10M of new money into the company (a primary investment) for 60%, and describes it as an 8x adjusted EBITDA valuation ($20M pre-money EV). Do those terms tie, and is the founder getting a good deal?",
        hint: "Work both directions. What percentage should $10M buy at a $20M pre-money EV with $4.4M of net debt? And what pre-money EV does $10M for 60% actually imply? Remember the $10M stays in the company as cash.",
        answer: "The terms do not tie, and the gap costs the founder. Net debt = $5.0M debt - $0.6M cash = $4.4M. At the quoted $20M EV, pre-money equity is $15.6M, so $10M of new money buys $10M / $25.6M = 39%, not 60%. Work it the other way: $10M for 60% implies post-money equity of $16.7M and pre-money equity of $6.7M. Because the $10M stays in the company as cash, EV = $16.7M + $4.4M - $10M = $11.1M, or 4.4x the $2.5M adjusted EBITDA. That is the real price. At a true $20M EV, a 60% stake would take $23.4M of primary money. (If the $10M instead went to the founder as a secondary sale, 60% at $21.1M EV would roughly match the quote. Primary vs secondary is the first question to ask.) What it costs: say the money, plus debt, builds EBITDA to $7M, exit is 11x ($77M), and net debt is $17M. Exit equity is $60M. The founder's 40% is $24M; at the 61% they should have kept it is $37M. So not a good deal as offered. Counter at 39%, or 60% for far more capital, and negotiate the liquidation preference and governance as hard as the price.",
        type: "diagnostic",
        keywords: ["pre-money", "post-money", "net debt", "primary", "secondary", "dilution", "39%", "$11.1M", "4.4x", "liquidation preference"]
      }
    ]
  },
  {
    id: "apex-logistics",
    difficulty: 3,
    name: "Apex Last-Mile Logistics",
    industry: "Transportation & Logistics",
    description: "Last-mile delivery company specializing in white-glove delivery of heavy/bulky items (furniture, appliances, fitness equipment) for e-commerce retailers. Founded 2017. 210 employees + 80 independent contractors. Fleet of 65 box trucks across 4 metro markets.",
    revenue: 38.5,
    context: "Explosive growth during and after COVID. Now shrinking as e-commerce demand normalizes: revenue fell 8.6% in 2025. Key question: was the boom a pull-forward, and where does revenue settle?",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [42.1, 38.5],
      cogs: [30.3, 28.1],
      grossProfit: [11.8, 10.4],
      sgaExpense: [6.2, 6.5],
      ownerComp: [0.6, 0.6],
      depreciation: [1.8, 2.0],
      amortization: [0.0, 0.0],
      interestExpense: [0.7, 1.4],
      otherIncome: [0.1, 0.7],
      netIncome: [2.6, 0.6],
      addBacks: { ownerPerks: 0.15, oneTimeExpenses: 0.4, aboveMarketRent: 0.0 }
    },
    balanceSheet: {
      cash: 1.2, ar: 5.8, inventory: 0.1, otherCurrentAssets: 0.4,
      ppe: 8.5, goodwill: 0, otherLtAssets: 0.3,
      ap: 3.2, currentDebt: 2.1, accruedExpenses: 1.8,
      ltDebt: 6.5, otherLtLiabilities: 0.8, equity: 1.9
    },
    cashFlow: {
      netIncome: 0.6, da: 2.0, changeWc: 0.8, capex: -2.5,
      debtPayments: -1.2, distributions: -0.3
    },
    keyMetrics: {
      ebitda: 4.0, adjustedEbitda: 4.55, ebitdaMargin: 10.4, adjustedEbitdaMargin: 11.8,
      grossMargin: 27.0, revenueGrowth: -8.6,
      recurringRevenuePct: 55, customerConcentration: 35,
      employeeCount: 210, avgRevenuePerEmployee: 0.183
    },
    redFlags: ["Revenue DECLINED 8.6% -- is this a trend or a correction?", "35% customer concentration -- one major e-commerce retailer", "CapEx intensive: $2.5M (6.5% of revenue) for fleet maintenance/expansion", "High leverage: $8.6M total debt on $4.55M adjusted EBITDA = 1.9x", "IC contractor model may face regulatory reclassification risk", "SGA grew 4.8% despite revenue declining -- can't cut costs fast enough?", "Equity is only $1.9M -- thin cushion", "Other income jumped from $0.1M to $0.7M and sits inside EBITDA. Strip it and operating EBITDA is $3.3M, down 34% from $5.0M in 2024. Adjusted is $3.85M, so leverage is 2.2x, not 1.9x"],
    greenFlags: ["White-glove last-mile is harder to displace than standard delivery", "Working capital improved (positive $0.8M change) -- getting paid faster", "Infrastructure (fleet, routes, driver network) is a real asset", "Four metro markets provide geographic diversification"],
    questions: [
      {
        id: "apex-logistics-q1",
        q: "Revenue declined 8.6% while SGA grew 4.8%. What does this tell you about the business's cost structure, and what would you model going forward?",
        hint: "Think about operating leverage -- in logistics, fixed costs are high. What happens to margins if revenue keeps declining?",
        answer: "This is negative operating leverage in action. Logistics has high fixed costs (fleet leases, facility costs, base staff) that don't shrink with revenue. SGA growing while revenue falls means margins are getting squeezed from both sides. If revenue drops another 10%, EBITDA could get cut in half because the fixed cost base stays. The reported numbers hide some of it: EBITDA fell from $5.1M to $4.0M, but $0.7M of the $4.0M is other income, so operating EBITDA fell 34% ($5.0M to $3.3M) on an 8.6% revenue decline. You'd want to model: (1) a stabilization case where revenue flatlines, (2) a continued decline case at -5-10%/year, and (3) understand which costs are truly variable vs. fixed. The key question: is this a COVID normalization (one-time reset) or a structural shift?",
        type: "diagnostic",
        keywords: ["operating leverage", "fixed costs", "margin compression", "cost structure", "variable vs fixed", "COVID normalization"]
      },
      {
        id: "apex-logistics-q2",
        q: "35% customer concentration with a single e-commerce retailer. How does this change your valuation approach?",
        hint: "Think about risk-adjusted multiples, scenario analysis, and what protections you'd need",
        answer: "This is a deal-breaker for many buyers and at minimum requires a significant discount. 35% concentration means $13.5M of revenue. At a 27% gross margin, losing it costs ~$3.6M of gross profit, so $4.55M of adjusted EBITDA falls to ~$0.9M even if every COGS dollar flexes, and to ~$0.2M once you strip the $0.7M of other income. Any stranded fleet or facility cost takes it negative. Approach: (1) Apply a lower multiple (maybe 4x vs 5-6x for diversified logistics), (2) Structure a significant earnout tied to customer retention, (3) In DD, get the contract terms -- is it a 3-year MSA or at-will? (4) Run a 'customer leaves' scenario: can the business survive on the remaining 65% of revenue? At 27% gross margins with this fixed cost structure, the answer is probably no in the short term.",
        type: "risk",
        keywords: ["risk-adjusted multiple", "earnout", "contract terms", "scenario analysis", "customer leaves", "valuation discount"]
      },
      {
        id: "apex-logistics-q3",
        q: "Free cash flow: Net income $0.6M + D&A $2.0M + WC improvement $0.8M - CapEx $2.5M = $0.9M. That is before debt principal ($1.2M) and distributions ($0.3M). What was the net change in cash for the year, in $M? Enter a negative number if cash was used.",
        hint: "Free cash flow here is after interest (it starts from net income) but before principal repayments and distributions. Take both out.",
        answer: "Net change in cash was -$0.6M ($0.9M FCF - $1.2M debt principal - $0.3M distributions). So no, this business is not generating cash for its owners; it is running down the balance, with $1.2M left. The $0.9M of FCF is only 20% of $4.55M adjusted EBITDA, and $0.8M of that came from a working capital release that will not repeat. Without it, FCF is $0.1M. The culprit is $2.5M of CapEx (trucks wear out and need replacing): this is a capital-intensive business masquerading as a service business. FCF does not even cover the $1.2M of scheduled principal. A buyer needs to understand whether the $2.5M CapEx is maintenance or growth. If it is mostly maintenance, there is no free cash flow to equity at this debt load.",
        type: "metric",
        expected: { value: -0.6, unit: "$M", label: "Net change in cash", bands: { exact: 0.05, close: 0.1, off: 0.3 } }
      },
      {
        id: "apex-logistics-q4",
        q: "Given everything you see, would you invest? At what price? Or would you walk away?",
        hint: "Balance the infrastructure value against the declining revenue, customer concentration, and capital intensity",
        answer: "I'd walk away or require a steep discount. Here's why: (1) declining revenue with no clear floor, (2) 35% customer concentration with high fixed costs, (3) poor FCF conversion means EBITDA is misleading, (4) the IC contractor model is a regulatory time bomb. If I HAD to make an offer, it would be 3-3.5x adjusted EBITDA ($13.7-15.9M EV) with a heavy earnout component, and I would argue it down from there: $0.7M of that EBITDA is other income, and on $3.85M of operating adjusted EBITDA the same multiples give $11.6-13.5M, against $7.4M of net debt. But honestly, the risk/reward doesn't work -- there are better deals in this space. This is a good example of a business that screens well on top-line metrics but falls apart when you dig into the cash flow and risk profile.",
        type: "thesis",
        keywords: ["declining revenue", "customer concentration", "FCF conversion", "capital intensity", "contractor risk", "walk away", "steep discount"]
      }
    ]
  },
  {
    id: "truenorth-saas",
    difficulty: 3,
    name: "TrueNorth Analytics",
    industry: "B2B SaaS / Cybersecurity Compliance",
    description: "Cloud-based cybersecurity compliance platform helping mid-market companies automate SOC 2, ISO 27001, and HIPAA audit readiness. Founded 2019 by two ex-Palo Alto Networks engineers. 68 employees, fully remote.",
    revenue: 14.2,
    context: "High-growth SaaS with strong retention metrics, reinvesting heavily in customer acquisition while still generating a modest ~$1.5M of free cash flow. Founders seeking PE growth equity to fund sales expansion without giving up majority control.",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [11.1, 14.2],
      cogs: [2.4, 3.1],
      grossProfit: [8.7, 11.1],
      sgaExpense: [5.8, 7.9],
      ownerComp: [0.6, 0.7],
      depreciation: [0.2, 0.3],
      amortization: [0.4, 0.5],
      interestExpense: [0.1, 0.1],
      otherIncome: [0.0, 0.1],
      netIncome: [1.6, 1.7],
      addBacks: { ownerPerks: 0.1, oneTimeExpenses: 0.3, aboveMarketRent: 0.0 }
    },
    balanceSheet: {
      cash: 2.8, ar: 1.9, inventory: 0.0, otherCurrentAssets: 0.4,
      ppe: 0.3, goodwill: 0, otherLtAssets: 3.2,
      ap: 0.5, currentDebt: 0.3, accruedExpenses: 1.4,
      ltDebt: 1.2, otherLtLiabilities: 0.8, equity: 4.4
    },
    cashFlow: {
      netIncome: 1.7, da: 0.8, changeWc: -0.6, capex: -0.4,
      debtPayments: -0.2, distributions: -0.5
    },
    keyMetrics: {
      ebitda: 2.6, adjustedEbitda: 3.0, ebitdaMargin: 18.3, adjustedEbitdaMargin: 21.1,
      grossMargin: 78.2, revenueGrowth: 27.9,
      recurringRevenuePct: 92, customerConcentration: 8,
      employeeCount: 68, avgRevenuePerEmployee: 0.209
    },
    redFlags: ["S&M spend is 38% of revenue ($5.4M embedded in SGA) and growing faster than revenue", "CAC payback period is ~20 months, above the 12-month SaaS benchmark", "Capitalized software costs ($3.2M in other LT assets) could mask true R&D spend", "FCF (~$1.5M) is thin for the growth ambition: S&M at 38% of revenue is growing faster than revenue, and the planned sales expansion would consume the $2.8M cash balance without outside capital", "Two co-founders splitting CEO/CTO roles. Decision-making bottleneck?"],
    greenFlags: ["92% recurring revenue on annual contracts. Very high revenue visibility", "Net revenue retention of ~115%. Existing customers are expanding", "78% gross margins typical of best-in-class SaaS", "Low customer concentration at 8%. No single customer dependency", "Large and growing TAM. Compliance spending is non-discretionary"],
    questions: [
      {
        id: "truenorth-saas-q1",
        q: "TrueNorth's gross margin is 78% ($3.1M COGS on $14.2M revenue). Next year revenue grows 28% again, but COGS grows only 14% because hosting and support scale. What gross margin does TrueNorth reach, in %?",
        hint: "Grow each line separately: $14.2M x 1.28 and $3.1M x 1.14. SaaS COGS is mostly hosting, customer support, and third-party data, and those do not grow one for one with revenue.",
        answer: "Gross margin reaches 80.6%: revenue is $18.2M, COGS is $3.5M, and gross profit is $14.6M. That is 2.4 points of expansion from operating leverage in COGS alone. COGS here is likely cloud hosting (perhaps ~$1.2M), customer success and support (~$1.4M), and third-party data and API costs (~$0.5M); get the real split in DD. The 78% today is solid for B2B SaaS (rule of thumb 70-85%). Note that margin did not expand last year (78.4% to 78.2%), so the seller has to show why COGS will start to scale now. The other risk is that margin rises because they underinvest in customer success, which shows up later as churn.",
        type: "metric",
        expected: { value: 80.6, unit: "%", label: "Gross margin next year" }
      },
      {
        id: "truenorth-saas-q2",
        q: "The balance sheet carries $3.2M of capitalized software (cumulative, net of amortization). 2025 CapEx was $0.4M; assume all of it is capitalized development. If you expensed that year's development instead, what would 2025 reported EBITDA be, in $M?",
        hint: "The $3.2M is a balance built up over several years. EBITDA only benefits from what was capitalized this year. Start from $2.6M reported EBITDA.",
        answer: "Reported EBITDA would be $2.2M ($2.6M - $0.4M), a 15.5% margin instead of 18.3%. Adjusted EBITDA would go from $3.0M to $2.6M. The trap is the $3.2M: it is a cumulative asset, not one year's spend, so expensing half of it against 2025 would overstate the hit fourfold. Capitalizing moves a cash cost off the P&L and into amortization, below EBITDA, so buyers compare SaaS companies on 'cash EBITDA' with all development expensed. The bigger question is the balance itself. With only $0.4M added and $0.5M amortized a year, $3.2M would take over six years to run off, long for software. Either useful lives are aggressive, or development was capitalized faster in the past, or some spend is not in the CapEx line. In DD, ask for the capitalization policy, a rollforward of the asset, and useful life assumptions.",
        type: "adjustment",
        expected: { value: 2.2, unit: "$M", label: "EBITDA with development expensed" }
      },
      {
        id: "truenorth-saas-q3",
        q: "A typical B2B SaaS company at this scale trades at 4-6x ARR or 8-12x EBITDA. What valuation range makes sense and what drives the wide spread?",
        hint: "Consider growth rate, retention, gross margin, and Rule of 40 (growth rate + EBITDA margin).",
        answer: "ARR is ~$13.1M (92% of $14.2M). At 4-6x ARR: $52.4-78.6M. At 8-12x adjusted EBITDA ($3.0M): $24-36M. The wide range exists because Rule of 40 score = 28% growth + 18% EBITDA margin = 46, which is above the 40 threshold and suggests premium valuation. However, FCF is thin (~$1.5M, about half of adjusted EBITDA) and the sales expansion needs outside capital, which tempers the multiple. A fair range is probably 5x ARR ($65.5M) for a growth equity deal where founders retain majority; 5x ARR is about 22x EBITDA, which is why growth SaaS is priced off ARR. Net debt = ($0.3M + $1.2M) - $2.8M = -$1.3M (net cash), so equity value ~ $66.8M. The key driver of the multiple is whether the 28% growth rate is sustainable or decelerating.",
        type: "diagnostic",
        keywords: ["ARR", "4-6x ARR", "8-12x EBITDA", "Rule of 40", "premium valuation", "free cash flow", "growth equity", "$65.5M", "$66.8M"]
      },
      {
        id: "truenorth-saas-q4",
        q: "The CAC payback period is 20 months, well above the SaaS benchmark of 12 months. How concerning is this and what would you investigate?",
        hint: "CAC payback affects capital efficiency and how much cash growth needs up front. But also consider LTV/CAC ratio and whether payback improves as the product matures.",
        answer: "A 20-month payback is concerning but not fatal, depending on context. Key investigation areas: (1) What is the fully-loaded CAC? Is it inflated by early-stage brand building that will normalize? (2) What is the LTV/CAC ratio? With ~115% NRR and low churn, LTV could be 5-6x CAC, which is healthy despite the long payback. (3) Is payback improving quarter over quarter? If it was 24 months a year ago, the trend is positive. (4) What are the unit economics by customer segment? Enterprise customers may have longer payback but higher LTV. (5) Is the sales cycle lengthening due to market saturation or competitive pressure? The business is not burning cash: it generates ~$1.5M of FCF. But at a 20-month payback every new customer is a cash outlay first, so a real sales expansion would absorb that FCF and the $2.8M of cash. The founders need outside capital to accelerate, not to survive, which gives the PE investor some leverage in negotiations but not all of it.",
        type: "risk",
        keywords: ["CAC payback", "LTV/CAC ratio", "unit economics", "capital efficiency", "sales cycle", "customer acquisition cost"]
      },
      {
        id: "truenorth-saas-q5",
        q: "92% recurring revenue with 115% NRR sounds great, but what are the risks hiding beneath those headline metrics?",
        hint: "Think about cohort analysis, gross vs. net retention, logo churn, and whether expansion revenue is masking underlying churn.",
        answer: "Several risks can hide behind strong headline metrics: (1) High NRR can mask high gross churn. If 15% of customers leave but the remaining 85% expand by 35%, NRR is 115% but you're losing logos fast. Need gross retention (should be >85%). (2) Expansion revenue may be driven by price increases, not true product adoption. Price-driven NRR is less sustainable. (3) Cohort analysis might show declining retention in newer cohorts, meaning the best customers were acquired early. (4) Annual contracts can mask churn. If contracts auto-renew with 90-day notice, true at-risk revenue might be higher than it appears. (5) The 8% top customer is likely on a custom enterprise deal. Losing that one customer would hurt disproportionately. In DD, you need a full cohort retention analysis, not just the blended NRR number.",
        type: "diagnostic",
        keywords: ["gross retention", "logo churn", "cohort analysis", "expansion revenue", "price increases", "contract terms", "NRR"]
      },
      {
        id: "truenorth-saas-q6",
        q: "Would you invest in TrueNorth? What's your thesis, and what's the biggest thing that could go wrong?",
        hint: "Balance the high-quality revenue model against the capital intensity of growth and competitive dynamics in cybersecurity SaaS.",
        answer: "Yes, with conviction. Thesis: TrueNorth has a cash-generative, high-retention business in a regulatory-driven market where compliance spend is non-discretionary. The play is: (1) invest $10-15M in growth equity to fuel sales expansion and reduce CAC payback through better go-to-market efficiency, (2) push gross margins toward 82%+ through infrastructure optimization, (3) layer in channel partnerships (MSPs, consultancies) to supplement direct sales, (4) target Rule of 40 score of 55+ within 3 years. Exit at 5-6x ARR once the company reaches $25-30M ARR. Biggest risk: a major cybersecurity platform (CrowdStrike, Palo Alto) launches a 'good enough' compliance module bundled with their core product, compressing TrueNorth's TAM and pricing power. This is a real threat in SaaS, and the moat here is product depth, not distribution. You need to believe the compliance workflow is complex enough that a bolt-on won't satisfy serious buyers.",
        type: "thesis",
        keywords: ["growth equity", "recurring revenue", "compliance", "TAM", "CAC efficiency", "channel partnerships", "competitive moat", "platform risk"]
      }
    ]
  },
  {
    id: "ironclad-construction",
    difficulty: 3,
    name: "Ironclad Builders",
    industry: "Commercial Construction / General Contracting",
    description: "Regional commercial general contractor specializing in government, healthcare, and education projects. Founded 1998 by a veteran project manager. 185 employees, bonded up to $25M per project. Operates across three Southeastern states.",
    revenue: 52.8,
    context: "Profitable GC with a strong backlog and government contract history. Owner (age 63) looking for succession and capital to pursue larger projects requiring higher bonding capacity.",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [49.8, 52.8],
      cogs: [40.8, 43.3],
      grossProfit: [9.0, 9.5],
      sgaExpense: [3.8, 4.1],
      ownerComp: [0.8, 0.9],
      depreciation: [0.7, 0.8],
      amortization: [0.0, 0.0],
      interestExpense: [0.3, 0.4],
      otherIncome: [0.1, 0.1],
      netIncome: [3.5, 3.4],
      addBacks: { ownerPerks: 0.3, oneTimeExpenses: 0.2, aboveMarketRent: 0.15 }
    },
    balanceSheet: {
      cash: 3.2, ar: 8.4, inventory: 0.0, otherCurrentAssets: 1.8,
      ppe: 4.2, goodwill: 0, otherLtAssets: 0.6,
      ap: 6.5, currentDebt: 1.0, accruedExpenses: 2.8,
      ltDebt: 2.4, otherLtLiabilities: 0.9, equity: 4.6
    },
    cashFlow: {
      netIncome: 3.4, da: 0.8, changeWc: -1.4, capex: -1.1,
      debtPayments: -0.6, distributions: -1.5
    },
    keyMetrics: {
      ebitda: 4.6, adjustedEbitda: 5.25, ebitdaMargin: 8.7, adjustedEbitdaMargin: 9.9,
      grossMargin: 18.0, revenueGrowth: 6.0,
      recurringRevenuePct: 15, customerConcentration: 22,
      employeeCount: 185, avgRevenuePerEmployee: 0.285
    },
    redFlags: ["18% gross margins are thin for construction. One bad project can wipe out a quarter", "22% customer concentration. Likely one large government agency or health system", "Project-based revenue. Only 15% is repeat/maintenance work", "Working capital intensive. $8.4M in AR on a $52.8M business means slow collections", "Bonding capacity of $25M limits project size. Larger competitors can bid on bigger jobs", "Owner succession risk. The owner's relationships drive project wins"],
    greenFlags: ["$68M backlog provides 15+ months of revenue visibility", "40% government contract mix provides payment certainty and counter-cyclical stability", "Experienced estimating team with <2% average cost overrun rate on completed projects", "Low leverage. Only $3.4M total debt on $5.25M adjusted EBITDA = 0.6x", "185 employees with low turnover (12% annually) in a tight labor market"],
    questions: [
      {
        id: "ironclad-construction-q1",
        q: "Ironclad's EBITDA margin is 8.7% ($4.6M on $52.8M revenue). One $20M project runs $1M over budget with no change order to recover it. What is the EBITDA margin after the overrun, in %?",
        hint: "Revenue does not change; the overrun lands in COGS and falls straight through to EBITDA. Commercial GC margins typically run 15-22% gross and 5-10% EBITDA, so there is little to absorb it.",
        answer: "EBITDA margin falls to 6.8% (($4.6M - $1.0M) / $52.8M), and gross margin from 18.0% to 16.1%. A 5% miss on one job wipes out 22% of annual EBITDA. That is the point about GC margins: 18% gross and 8.7% EBITDA are both mid-range or better for a commercial GC (rule of thumb 15-22% gross, 5-10% EBITDA), but they are thin in absolute terms. Margin risks include: (1) rising materials costs (steel, concrete, lumber), (2) labor cost inflation in a tight market, (3) project delays causing overhead absorption issues, (4) competitive bidding pressure on new work. In DD, you'd want the project-level P&L for the last 3 years. The standard deviation of project margin matters more than the average.",
        type: "metric",
        expected: { value: 6.8, unit: "%", label: "EBITDA margin after the overrun", bands: { exact: 0.1, close: 0.4, off: 1.5 } }
      },
      {
        id: "ironclad-construction-q2",
        q: "The owner takes $900K in comp plus $300K in perks. There is also $200K in one-time legal fees and $150K in above-market rent paid on a property the owner holds personally. Leaving the $900K comp as is, what is adjusted EBITDA, in $M? Build the full bridge from net income.",
        hint: "Start with net income, add back interest, taxes (assume pass-through), D&A, then add-backs. Be precise.",
        answer: "Adjusted EBITDA is $5.25M. Bridge: Net Income $3.4M + Depreciation $0.8M + Interest $0.4M = EBITDA of $4.6M (no entity-level tax to add back, assuming a pass-through). Add-backs: $0.3M owner perks + $0.2M one-time legal + $0.15M above-market rent = $0.65M. $4.6M + $0.65M = $5.25M, a 9.9% margin. The rent add-back is legitimate only because the owner is the landlord: the excess is a payment to the owner, and it disappears only if the lease is reset to market at close, so make that a closing condition. If you also normalize owner comp (replace $0.9M with a $250K GM), that adds another $0.65M, bringing EBITDA to ~$5.9M or an 11.2% margin. Be careful with that one: this owner wins the work, and the replacement may cost far more than $250K.",
        type: "adjustment",
        expected: { value: 5.25, unit: "$M", label: "Adjusted EBITDA" }
      },
      {
        id: "ironclad-construction-q3",
        q: "With a $68M backlog and $52.8M in annual revenue, what does the backlog-to-revenue ratio tell you? How would you use this in your valuation framework?",
        hint: "Backlog is closer to a SaaS company's contracted but unbilled revenue than to its sales pipeline. It provides revenue visibility but isn't guaranteed. Think about burn rate and backlog quality.",
        answer: "Backlog-to-revenue ratio is 1.29x ($68M / $52.8M), meaning roughly 15 months of current revenue is in the pipeline. This is solid for a GC. 40% of backlog is government work, which is highly reliable (government projects rarely cancel). However, backlog is not revenue. Key questions: (1) What is the average margin in the backlog vs. historical? If they bid aggressively to fill backlog, margins could decline. (2) How much of the backlog is contracted vs. LOI / awarded but unsigned? (3) What is the typical conversion rate from backlog to revenue? For valuation, a strong backlog supports a higher multiple (maybe 5-6x adjusted EBITDA vs. 4-5x for a GC with weak visibility). At 5.5x adjusted EBITDA ($5.25M), EV would be ~$28.9M. The backlog provides downside protection that justifies the premium.",
        type: "diagnostic",
        keywords: ["backlog", "1.29x", "15 months", "government", "5-6x", "$28.9M", "downside protection", "backlog quality", "conversion rate"]
      },
      {
        id: "ironclad-construction-q4",
        q: "Construction is inherently project-based, and only 15% of Ironclad's revenue repeats. How does this affect your risk assessment and what would you do post-acquisition to improve revenue predictability?",
        hint: "Think about how PE firms create recurring revenue in project-based businesses: service contracts, maintenance programs, preferred vendor agreements.",
        answer: "Project-based revenue is the Achilles' heel of construction investing. Every year starts at zero, and you're only as good as your next bid. Risk factors: (1) Revenue can swing 20-30% year over year based on project timing, (2) Fixed overhead doesn't flex with project volume, (3) A recession can freeze project starts overnight. Post-acquisition revenue predictability plays: (1) Build a maintenance/facilities management division offering annual contracts to past clients (target 30%+ recurring within 3 years), (2) Pursue multi-year MSAs with health systems and school districts for ongoing renovation work, (3) Develop a preferred vendor program with repeat clients that provides right of first refusal on new projects, (4) Acquire a specialty subcontractor with maintenance contracts. The goal is to shift from 15% to 40%+ recurring revenue, which also supports a higher exit multiple.",
        type: "risk",
        keywords: ["project-based revenue", "recurring revenue", "maintenance contracts", "revenue predictability", "MSA", "preferred vendor", "facilities management"]
      },
      {
        id: "ironclad-construction-q5",
        q: "The estimating team has a <2% cost overrun rate. Why is this metric so critical in construction, and how would you protect it post-acquisition?",
        hint: "In a thin-margin business, estimating accuracy is the difference between profit and loss. Think about what happens when key estimators leave.",
        answer: "In a business with 18% gross margins, a 2% cost overrun on a $20M project ($400K) represents about 9% of annual EBITDA. The estimating team IS the competitive advantage. Most GCs run 5-8% average overruns, so <2% is exceptional. This creates two risks and one opportunity: Risks: (1) Key-person risk on the estimating team. If the lead estimator leaves, accuracy could drop significantly. Need to understand the team depth and how knowledge is transferred. (2) The low overrun rate might be because they bid conservatively and leave money on the table. Opportunity: This accuracy supports bidding on larger, more complex projects where competitors struggle. Post-acquisition protection: (1) Retention bonuses and equity incentives for key estimators, (2) Document and systematize the estimating process (proprietary database of costs by project type), (3) Invest in estimating software to reduce dependency on individual judgment.",
        type: "diagnostic",
        keywords: ["estimating accuracy", "cost overruns", "key-person risk", "competitive advantage", "margin protection", "process documentation"]
      },
      {
        id: "ironclad-construction-q6",
        q: "Would you invest in Ironclad? What is your thesis and how do you get to a 3x MOIC in a low-growth, thin-margin business?",
        hint: "Construction is typically a 'pass' for PE. What would make this one different? Think about the value creation levers beyond organic growth.",
        answer: "Cautious yes, but only at the right price and with a clear operational playbook. Thesis: Ironclad is a well-run GC with a certification/bonding moat, excellent estimating, and government relationships that are hard to replicate. The 3x MOIC path: (1) Increase bonding capacity from $25M to $50M+ per project by adding PE-backed financial strength. This unlocks a larger addressable market immediately. (2) Build recurring revenue through a facilities management division (target $8-10M within 3 years). (3) Margin expansion by investing in project management technology and prefab capabilities (push EBITDA margin from 10% to 13%). (4) Selective bolt-on acquisitions of specialty subcontractors to vertically integrate and capture subcontractor margin. (5) Entry price matters enormously. At 4.5x adjusted EBITDA, EV is $23.6M. Growing EBITDA to ~$8M and exiting at 5.5x gives $44M, which is only 1.9x with no debt. Getting to 3x takes leverage: with 2.0x debt at entry ($10.5M) the equity check is $13.1M, and 3x means $39M of exit equity, so net debt has to fall to ~$5M over 4-5 years. That leaves little room, because GC cash flow is lumpy and the surety will cap how much debt the company can carry and still bond bigger jobs. Achievable but requires disciplined execution. 5.5x may be where the market clears (q3), but these returns do not support paying more than 5x.",
        type: "thesis",
        keywords: ["bonding capacity", "facilities management", "recurring revenue", "margin expansion", "bolt-on acquisitions", "vertical integration", "entry price", "leverage", "debt paydown"]
      }
    ]
  },
  {
    id: "vitality-vet",
    difficulty: 2,
    name: "Vitality Pet Wellness",
    industry: "Healthcare Services / Veterinary",
    description: "Multi-location veterinary clinic group with 3 clinics across suburban Atlanta. Founded 2018 by a veterinarian-turned-operator. 52 employees, 7 veterinarians. Offers primary care, surgery, dental, and wellness plans.",
    revenue: 8.4,
    context: "Early-stage vet roll-up with strong unit economics and a wellness plan model that drives recurring revenue. Founder seeking PE capital to acquire 3-4 more clinics and build a regional platform. Revenue is slightly below the typical $10M LMM threshold.",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [6.9, 8.4],
      cogs: [2.6, 3.2],
      grossProfit: [4.3, 5.2],
      sgaExpense: [2.3, 3.1],
      ownerComp: [0.5, 0.5],
      depreciation: [0.3, 0.3],
      amortization: [0.1, 0.2],
      interestExpense: [0.2, 0.2],
      otherIncome: [0.0, 0.1],
      netIncome: [0.9, 1.0],
      addBacks: { ownerPerks: 0.15, oneTimeExpenses: 0.3, aboveMarketRent: 0.0 }
    },
    balanceSheet: {
      cash: 0.5, ar: 0.4, inventory: 0.3, otherCurrentAssets: 0.1,
      ppe: 1.8, goodwill: 1.6, otherLtAssets: 0.3,
      ap: 0.4, currentDebt: 0.4, accruedExpenses: 0.5,
      ltDebt: 2.1, otherLtLiabilities: 0.2, equity: 1.4
    },
    cashFlow: {
      netIncome: 1.0, da: 0.5, changeWc: -0.1, capex: -0.4,
      debtPayments: -0.3, distributions: -0.4
    },
    keyMetrics: {
      ebitda: 1.7, adjustedEbitda: 2.15, ebitdaMargin: 20.2, adjustedEbitdaMargin: 25.6,
      grossMargin: 61.9, revenueGrowth: 21.7,
      recurringRevenuePct: 65, customerConcentration: 2,
      employeeCount: 52, avgRevenuePerEmployee: 0.162
    },
    redFlags: ["Revenue of $8.4M is below the typical $10M LMM threshold. Some PE funds won't look at this", "21.7% growth is a mix of organic + acquired. What is same-store growth?", "$1.6M in goodwill from clinic acquisitions. Were they fairly priced?", "Vet shortage is a national issue. Losing 1-2 vets could materially impact revenue", "3 locations is very early stage. Integration complexity will grow with each acquisition", "One-time expenses of $300K. Likely acquisition and integration costs that will recur", "SG&A grew 35% ($2.3M to $3.1M) on 22% revenue growth, so EBITDA margin slipped from 21.7% to 20.2%. Overhead is being built ahead of scale"],
    greenFlags: ["65% recurring revenue from wellness plans and routine care. Very sticky", "62% gross margins are strong for veterinary and roughly stable (62.3% to 61.9%)", "2% customer concentration. Extremely diversified patient base", "Pet healthcare spending is recession-resistant and growing with humanization trend", "Demographic tailwinds: pet ownership at all-time highs, spending per pet increasing 8-10% annually", "Founder is an operator, not just a clinician. Scalable leadership model"],
    questions: [
      {
        id: "vitality-vet-q1",
        q: "Vitality has 7 veterinarians on $8.4M of revenue. What is revenue per veterinarian, in $M? Use your work to say what it tells you about productivity and room to grow.",
        hint: "Industry average is $800K-1.2M per vet. Think about what drives revenue per vet: visit volume, average transaction value, ancillary services.",
        answer: "Revenue per veterinarian is $1.2M ($8.4M / 7), at the top of the usual $800K-$1.2M range. This could mean: (1) Vets are fully booked with limited appointment availability, meaning organic growth is capacity-constrained without adding vets. (2) Average transaction value is high, possibly driven by wellness plans that bundle services. (3) Good ancillary revenue (dental, surgery, diagnostics) supplementing primary care. The implication for growth: organic revenue growth requires either adding vets (hard in a shortage) or increasing revenue per visit (limited upside if already at the top). It is also a concentration number: each vet who leaves takes ~14% of revenue. This reinforces that acquisitions are the primary growth lever. In DD, you'd want visit volume trends, average ticket size by service, and vet utilization rates by clinic.",
        type: "metric",
        expected: { value: 1.2, unit: "$M", label: "Revenue per veterinarian" }
      },
      {
        id: "vitality-vet-q2",
        q: "Reported EBITDA is $1.7M. The seller adds back $300K of one-time expenses (likely acquisition costs) and $150K of owner perks. You disallow the $300K, accept the perks, and reset the $500K owner comp to a market $350-400K for a multi-site CEO. What adjusted EBITDA do you underwrite, in $M?",
        hint: "In a roll-up, are acquisition costs really one-time? Take $1.7M, add the perks, then add only the owner comp above market.",
        answer: "Underwrite $1.95-2.0M: $1.7M reported + $0.15M owner perks = $1.85M, plus $0.10-0.15M for owner comp above a $350-400K market salary. The seller presents $2.15M ($1.7M + $0.15M + $0.3M). Two judgments drive the gap: (1) The $300K 'one-time' acquisition costs will recur if the strategy is to acquire 3-4 more clinics. This is a recurring cost of doing business. (2) Owner comp of $500K is modestly above what a replacement would cost, so a small add-back is fair, but only if the founder signs an employment agreement at the lower number. The difference between $2.15M and $1.95M is about 9%, worth $1.2-1.6M of price at 6-8x.",
        type: "adjustment",
        expected: { value: 1.975, unit: "$M", label: "Underwritten adjusted EBITDA", range: [1.95, 2] }
      },
      {
        id: "vitality-vet-q3",
        q: "Vet roll-ups have traded at 10-12x EBITDA at scale. Vitality is at $8.4M revenue with 3 locations. What multiple is appropriate now, and how does the 'platform premium' work?",
        hint: "Think about the multiple arbitrage in roll-ups: buy individual practices at 4-6x, build a platform valued at 10-12x. But you need scale to get there.",
        answer: "At 3 locations and $8.4M revenue, Vitality is too small for platform multiples. Current fair value: 6-8x adjusted EBITDA ($2.15M) = $12.9-17.2M EV. The platform premium works like this: individual vet practices trade at 4-6x EBITDA. A PE-backed platform at 10+ locations and $5M+ EBITDA trades at 10-12x because of (1) diversification, (2) professional management, (3) growth predictability, and (4) strategic acquirer interest. The arbitrage: buy clinics at 5x, integrate them into the platform, and the whole entity re-rates to 10-12x at exit. If Vitality grows to $25M revenue and $5M EBITDA through acquisitions and organic growth, exit at 11x = $55M. Do not compare that with the ~$15M entry price alone: getting there takes another ~$15M (about $2.85M of acquired EBITDA at 5x, plus integration). $55M on $30M of total capital is ~1.8x before debt. Fund the acquisitions with $15M of debt (3.0x exit EBITDA) and it is $40M of exit equity on $15M, or ~2.7x. The arbitrage is real, but it is the acquisition capital and the integration that earn it, and execution risk is high.",
        type: "diagnostic",
        keywords: ["platform premium", "6-8x", "10-12x", "multiple arbitrage", "$12.9-17.2M", "scale", "acquisition capital", "$55M exit", "execution risk", "roll-up"]
      },
      {
        id: "vitality-vet-q4",
        q: "There are only ~120,000 veterinarians in the US and demand far outstrips supply. How does the vet shortage affect your risk assessment of this deal?",
        hint: "Think about both the risk (losing vets) and the opportunity (barrier to new competition). Consider retention strategies.",
        answer: "The vet shortage is both the biggest risk and the biggest opportunity: Risk: (1) Losing even 1 of 7 vets means ~14% of revenue ($1.2M). (2) Recruiting costs are high ($30-50K per vet placement). (3) Remaining vets face burnout from overwork, creating a turnover spiral. (4) Salary inflation is 5-8% annually, compressing margins. Opportunity: (1) The shortage is a massive barrier to entry. No one can open competing clinics without vets. (2) Clinics with strong culture and modern equipment attract talent. (3) Consolidation platforms can offer vets career paths, mentorship, and better work-life balance than solo practices. Mitigation: (1) Retention bonuses and equity incentives for vets. (2) Invest in support staff (vet techs) to leverage vet time. (3) Competitive benefits including student loan repayment. (4) Maintain manageable caseloads. In DD, you need vet employment agreements, tenure data, and non-compete enforceability by state.",
        type: "risk",
        keywords: ["vet shortage", "talent retention", "burnout", "salary inflation", "barrier to entry", "recruitment", "non-compete", "equity incentives"]
      },
      {
        id: "vitality-vet-q5",
        q: "21.7% revenue growth is a blend of organic and acquired growth. How would you decompose this and why does it matter for the investment thesis?",
        hint: "Acquired growth requires capital and carries integration risk. Organic growth is higher quality. Separating them tells you what you are really buying.",
        answer: "Decomposition approach: If Vitality acquired one clinic mid-year that generates $1.0M annually (contributing ~$0.5M in the partial year), organic growth would be: ($8.4M - $0.5M acquired - $6.9M prior year) / $6.9M = ~14.5% organic growth. This distinction is critical because: (1) 14.5% organic growth is very strong for vet clinics (industry average is 5-8%), validating the wellness plan model. (2) Acquired growth of ~7% cost money to purchase, meaning actual cash returns from acquisitions depend on the purchase multiple. (3) If organic growth is only 5-6% and the rest is acquired, the business is dependent on M&A to hit growth targets, which is riskier and more capital-intensive. For the thesis, you want to see 10%+ organic growth proving the model works, with acquisitions layered on top for acceleration. If organic growth is weak, you are just buying revenue, not a platform.",
        type: "diagnostic",
        keywords: ["organic growth", "acquired growth", "same-store growth", "wellness plans", "integration risk", "capital intensity", "revenue quality"]
      },
      {
        id: "vitality-vet-q6",
        q: "Would you invest in Vitality despite it being below the $10M revenue threshold? What is your thesis and what must be true for it to work?",
        hint: "Below $10M is unusual for PE. What justifies the exception? Think about unit economics, growth trajectory, and the path to scale.",
        answer: "Yes, but as a growth equity bet with specific milestones. Thesis: Vitality is a sub-scale platform with proven unit economics, a differentiated wellness plan model driving 65% recurring revenue, and a founder who is an operator, not just a clinician. The play: invest $8-10M to acquire 4-5 clinics over 18 months, reaching $18-20M revenue and $4-5M EBITDA. Exit at 8-10x EBITDA ($32-50M) in 4-5 years. What must be true: (1) Same-store organic growth stays above 10%, proving the wellness model works across locations. (2) Vet retention rate stays above 85%, which means the culture and compensation model are scalable. (3) Acquired clinics can be integrated within 6 months and brought to platform-level margins. (4) The founder can manage 7-8 locations without burning out or the team can hire a COO. (5) Acquisition multiples for individual practices stay at 4-6x, preserving the arbitrage. If any of these fail, the thesis breaks. It is a higher-risk, higher-reward bet than a $20M platform, but the sub-$10M entry point means a lower purchase price and more upside.",
        type: "thesis",
        keywords: ["growth equity", "sub-scale platform", "wellness plans", "vet retention", "multiple arbitrage", "organic growth", "integration", "unit economics"]
      }
    ]
  },
  {
    id: "meridian-fulfillment",
    difficulty: 2,
    name: "Meridian Fulfillment Co.",
    industry: "E-Commerce Fulfillment / 3PL",
    description: "Third-party logistics provider specializing in order fulfillment for direct-to-consumer e-commerce brands. Founded 2015. 145 employees across 3 warehouse locations (NJ, TX, NV). Handles pick, pack, ship, and returns processing.",
    revenue: 29.5,
    context: "Growing 3PL riding the DTC e-commerce wave. Has invested heavily in warehouse automation. Seeking PE capital to open a 4th facility and fund technology upgrades. Competes with Amazon FBA, ShipBob, and regional players.",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [26.3, 29.5],
      cogs: [17.9, 20.1],
      grossProfit: [8.4, 9.4],
      sgaExpense: [4.2, 4.8],
      ownerComp: [0.7, 0.8],
      depreciation: [1.0, 1.2],
      amortization: [0.1, 0.1],
      interestExpense: [0.6, 0.7],
      otherIncome: [0.3, 0.3],
      netIncome: [2.1, 2.1],
      addBacks: { ownerPerks: 0.2, oneTimeExpenses: 0.35, aboveMarketRent: 0.0 }
    },
    balanceSheet: {
      cash: 1.4, ar: 3.8, inventory: 0.0, otherCurrentAssets: 0.5,
      ppe: 6.2, goodwill: 0, otherLtAssets: 1.1,
      ap: 2.3, currentDebt: 1.5, accruedExpenses: 1.6,
      ltDebt: 3.8, otherLtLiabilities: 0.7, equity: 3.1
    },
    cashFlow: {
      netIncome: 2.1, da: 1.3, changeWc: -0.5, capex: -2.2,
      debtPayments: -0.8, distributions: -0.6
    },
    keyMetrics: {
      ebitda: 4.1, adjustedEbitda: 4.65, ebitdaMargin: 13.9, adjustedEbitdaMargin: 15.8,
      grossMargin: 31.9, revenueGrowth: 12.2,
      recurringRevenuePct: 40, customerConcentration: 18,
      employeeCount: 145, avgRevenuePerEmployee: 0.203
    },
    redFlags: ["Amazon FBA is the 800-pound gorilla. Brands can switch to FBA with minimal friction", "CapEx intensive: $2.2M (7.5% of revenue) for warehouse equipment and automation", "18% customer concentration. Likely one large DTC brand that could pull volume", "Seasonal volatility. Q4 can be 35-40% of annual revenue. Miss peak season and the year is wrecked", "Only 40% contracted revenue. 60% is transactional and can leave with 30-day notice", "Net income flat YoY ($2.1M both years) despite 12% revenue growth. Where is the margin expansion?", "Other income of $0.3M in both years sits inside EBITDA. Strip it and operating EBITDA is $3.8M, adjusted $4.35M. Get support that it recurs"],
    greenFlags: ["3 warehouse locations provide geographic coverage and redundancy (NJ, TX, NV)", "Automation investments ($1.1M in other LT assets) reducing cost per order over time", "The 40% that is contracted runs 3 years on average with growing DTC brands, a stable base", "12% revenue growth outpacing the broader 3PL industry growth of 8%", "Returns processing capability is a high-margin, differentiated service", "No inventory on balance sheet. Customers own the goods, so Meridian carries no obsolescence risk"],
    questions: [
      {
        id: "meridian-fulfillment-q1",
        q: "With $20.1M in COGS and an estimated 2.5M orders processed, what is Meridian's cost per order, in dollars? Use your work to lay out the unit economics.",
        hint: "COGS / orders = cost per order. Then compare it with average revenue per order. What drives cost per order down?",
        answer: "Cost per order is $8.04 ($20.1M / 2.5M orders). Average revenue per order is $11.80 ($29.5M / 2.5M), so gross profit per order is $3.76, a 31.9% gross margin. Decent, not great, for a 3PL. What drives improvement: (1) Automation reduces labor per order, the largest piece of COGS. A $500K project that takes $0.10 out of each order saves $250K a year, a two-year payback. (2) Order density: more orders per warehouse = lower fixed cost allocation. (3) Shipping rate negotiation with carriers improves with volume. (4) Returns processing usually carries better margin than outbound fulfillment. For the model, every 1% off cost per order is worth ~$0.2M of EBITDA, provided customers do not claw it back in pricing. Tie any decline to specific automation projects rather than assuming a trend.",
        type: "metric",
        expected: { value: 8.04, unit: "$", label: "Cost per order" }
      },
      {
        id: "meridian-fulfillment-q2",
        q: "Revenue grew $3.2M (12%) but net income stayed at $2.1M. EBITDA was $3.8M in 2024 and $4.1M in 2025. What share of the incremental revenue reached EBITDA, in %? Use your work to show where the rest went.",
        hint: "Incremental margin = change in EBITDA / change in revenue. Then trace the $3.2M through COGS, SGA, owner comp, D&A, and interest.",
        answer: "The incremental EBITDA margin is 9.4% ($0.3M / $3.2M), below the 13.9% Meridian earns overall. So growth is diluting margin (14.4% to 13.9%), not creating operating leverage. Where the $3.2M went: COGS took $2.2M (proportional, so gross margin held at 31.9%), SGA $0.6M (up 14% vs 12% revenue growth), and owner comp $0.1M. That leaves $0.3M of EBITDA, and D&A ($0.2M, from automation) and interest ($0.1M, more debt) used all of it. Total: $3.2M, which is why net income is flat. The question is whether the automation behind the higher D&A will reduce labor enough to lift incremental margin. If not, this is a scale-but-not-profit story, which is less attractive for PE. You need a credible path to 16-18% EBITDA margins within 2-3 years for the deal to work.",
        type: "metric",
        expected: { value: 9.4, unit: "%", label: "Incremental EBITDA margin", bands: { exact: 0.3, close: 1, off: 3 } }
      },
      {
        id: "meridian-fulfillment-q3",
        q: "3PL businesses typically trade at 6-8x EBITDA. What drives the multiple range, and where does Meridian fall?",
        hint: "Think about what makes a 3PL worth 8x vs. 6x: contract quality, technology, customer diversification, and growth profile.",
        answer: "Multiple drivers in 3PL. Higher end (8x+): high contracted revenue percentage, strong technology / automation, diversified customer base, double-digit growth, and returns / value-added services. Lower end (6x): transactional revenue, commodity services, customer concentration, and low barriers to entry. Meridian falls in the middle. Positives: 12% growth, 3 facilities, automation investments, returns processing capability. Negatives: only 40% contracted (below the 60%+ threshold for premium multiples), 18% concentration, flat margins. Fair range: 6.5-7.5x adjusted EBITDA ($4.65M) = $30.2-34.9M EV. Net debt = ($1.5M + $3.8M) - $1.4M = $3.9M. Equity value: $26.3-31.0M. To command 8x+, Meridian needs to get contracted revenue above 60% and demonstrate margin expansion from automation investments.",
        type: "diagnostic",
        keywords: ["6.5-7.5x", "$30.2-34.9M", "contracted revenue", "60% threshold", "18% concentration", "automation", "value-added services", "$26.3-31.0M equity"]
      },
      {
        id: "meridian-fulfillment-q4",
        q: "60% of Meridian's revenue is transactional (no contract, 30-day notice). How does this change your risk assessment compared to the 40% that is contracted?",
        hint: "Transactional revenue in 3PL means customers can leave for Amazon FBA, ShipBob, or any competitor with minimal switching costs. What protects Meridian?",
        answer: "The 60% transactional revenue is a significant risk. In practical terms: (1) $17.7M in revenue could theoretically walk out the door with 30 days notice. (2) Amazon FBA offers a 'good enough' alternative for many brands with no setup cost. (3) Newer competitors (ShipBob, ShipMonk) are aggressively pricing to win share. However, switching costs are higher than they appear: (1) Integration work (connecting to the brand's e-commerce platform, ERP, returns portal) creates friction. (2) Brands have to re-train their operations team on new systems. (3) Mid-peak-season switching is nearly impossible. Mitigation: (1) Convert transactional customers to 1-2 year contracts with volume commitments and pricing incentives. (2) Deepen integrations to increase switching costs. (3) Offer value-added services (kitting, subscription box assembly, returns processing) that commoditized 3PLs don't provide. Target: move from 40% to 65% contracted within 2 years post-acquisition.",
        type: "risk",
        keywords: ["transactional revenue", "switching costs", "Amazon FBA", "contract conversion", "customer retention", "integration", "value-added services"]
      },
      {
        id: "meridian-fulfillment-q5",
        q: "Meridian processes ~2.5M orders across 3 warehouses. What does warehouse utilization look like, and why does peak season capacity matter so much in 3PL?",
        hint: "Think about average daily throughput vs. peak throughput. A 3PL that's 85% utilized on average may be 120% at peak, meaning they have to turn away business.",
        answer: "At 2.5M orders across 3 warehouses, average throughput is ~833K orders per facility per year, or ~3,200 orders per day. But if Q4 is 35-40% of volume, peak daily throughput could hit 5,000-6,000 orders per facility. This creates several issues: (1) If warehouses are 80% utilized on average, they're 110-120% at peak, requiring expensive temp labor, overtime, and potential service level failures. (2) Brands evaluate 3PLs based on peak performance. One blown peak season and a customer is gone. (3) Building capacity for peak means excess capacity for 8 months of the year, killing utilization economics. (4) The 4th warehouse they want to build addresses peak capacity but adds fixed costs year-round. In DD, ask for monthly order volume by warehouse for the last 3 years, peak season SLA performance, and the staffing model (how many temps vs. permanent at peak). The ideal is 70% average utilization with the flexibility to surge to 100% at peak through automation and flex labor.",
        type: "diagnostic",
        keywords: ["warehouse utilization", "peak season", "throughput", "capacity planning", "temp labor", "service levels", "seasonal volatility"]
      },
      {
        id: "meridian-fulfillment-q6",
        q: "Would you invest in Meridian? What is your thesis and how do you win against Amazon FBA?",
        hint: "You cannot beat Amazon on scale or price. Think about where a mid-market 3PL can differentiate and build a defensible position.",
        answer: "Yes, with a focused differentiation strategy. You cannot beat Amazon on price or scale, so don't try. Thesis: Meridian targets the underserved mid-market DTC brand ($5-50M revenue) that has outgrown Amazon FBA but is too small for enterprise 3PLs (XPO, Radial). The play: (1) Invest $5-8M in the 4th warehouse and automation to reduce cost per order by about 5% over 3 years (68% x 5% = 3.4 points). (2) Build a technology layer (real-time analytics, inventory optimization, branded tracking) that creates switching costs. (3) Expand returns processing and value-added services (kitting, subscription assembly) to drive higher margin per order. (4) Convert transactional customers to contracts through volume incentives and custom integration work. (5) Selectively acquire 1-2 smaller 3PLs for their customer books and geographic coverage. Target: grow from $29.5M to $45M revenue and improve EBITDA margin from 16% to 19% in 4 years, then exit at 7-8x EBITDA ($8.5M x 7.5 = $63.8M). The Amazon risk is real but manageable if you stay focused on the mid-market niche where FBA's limitations (no custom branding, limited returns flexibility, no kitting) matter most to customers.",
        type: "thesis",
        keywords: ["mid-market DTC", "Amazon FBA differentiation", "automation", "returns processing", "switching costs", "contract conversion", "value-added services", "niche focus"]
      }
    ]
  }
];
