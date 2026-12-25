export const LEARN_CONTENT = [
  // ===== SECTION 1: ANALYZING FINANCIAL STATEMENTS =====
  {
    id: "s1",
    title: "1. Analyzing Financial Statements",
    subsections: [
      {
        id: "s1a",
        title: "1A. Gross Margin",
        summary: "What the business keeps after direct costs, and what that says about pricing power.",
        objectives: [
          "Understand why gross margin is one of the first measures PE analyzes",
          "Build the gross margin formula from P&L components",
          "Calculate Summit Mechanical's gross margin",
        ],
        skillTags: ["Gross Margin", "Income Statement", "Summit HVAC"],
        timeEstimate: 6,
        suggestedQuestions: [
          "Why does gross margin matter more than revenue for PE investors?",
          "How would a 2% drop in COGS impact Summit's valuation?",
        ],
        blocks: [
          {
            type: "text",
            content: "Gross margin is one of the first measures PE analysts analyze on any income statement. It tells you how much money the business keeps after paying direct costs (COGS) to deliver its product or service. A high gross margin means pricing power and room for overhead; a low or declining one signals a commodity business or cost pressure."
          },
          {
            type: "text",
            content: "The formula is simple: Gross Profit divided by Revenue. Drag the correct items from Summit's P&L below to build the equation."
          },
          {
            type: "text",
            content: "A note on SG&A: the $7.3M here includes $2.0M of owner compensation. The Summit practice case shows the same money on two lines, $5.3M of SG&A and $2.0M of owner compensation. Gross margin is the same either way."
          },
          {
            type: "calculationExercise",
            id: "ex-1a-calc",
            layout: "division",
            instruction: "Build the gross margin formula by putting the correct items from the P&L into the equation.",
            resultLabel: "Gross Margin",
            resultValue: "36.0%",
            explanation: "Summit's 36% gross margin is solid for HVAC services. It means for every dollar of revenue, $0.36 remains after paying technicians, parts, and direct job costs. In LMM screening, you compare gross margin within the industry. HVAC services typically run 30-40%, so Summit is at the higher end, suggesting good pricing discipline or an efficient service model.",
            zones: [
              { id: "numerator", correctIds: ["gross-profit"], hint: "What profit goes on top?" },
              { id: "denominator", correctIds: ["revenue"], hint: "Divide by what?" }
            ],
            draggables: [
              { id: "revenue", label: "Revenue", value: "$32.5M" },
              { id: "cogs", label: "COGS", value: "$20.8M" },
              { id: "gross-profit", label: "Gross Profit", value: "$11.7M" },
              { id: "net-income", label: "Net Income", value: "$3.1M" },
              { id: "sga", label: "SG&A", value: "$7.3M" }
            ],
            supplementalItems: []
          }
        ]
      },
      {
        id: "s1b",
        title: "1B. Net Margin",
        summary: "How much revenue reaches the bottom line, and why that number misleads in LMM deals.",
        objectives: [
          "Build the net margin formula",
          "Understand why net margin misleads in LMM PE",
          "See how owner discretionary spending distorts the bottom line",
        ],
        skillTags: ["Net Margin", "Income Statement", "Summit HVAC"],
        timeEstimate: 6,
        suggestedQuestions: [
          "Why is net margin often misleading in LMM PE?",
          "What expenses distort Summit's net margin?",
        ],
        blocks: [
          {
            type: "text",
            content: "Net margin shows how much of each revenue dollar survives all the way to the bottom line after every expense: COGS, SG&A, depreciation, interest, and taxes. In public company analysis, net margin is a core metric. In LMM PE, it is often misleading because one-time costs, discretionary spending, and tax structures distort it."
          },
          {
            type: "text",
            content: "That said, building the formula is essential. It sets up the next step: understanding why PE uses EBITDA instead."
          },
          {
            type: "calculationExercise",
            id: "ex-1b-calc",
            layout: "division",
            instruction: "Build the net margin formula. What goes in the numerator and denominator?",
            resultLabel: "Net Margin",
            resultValue: "9.5%",
            explanation: "Summit's 9.5% net margin looks thin, but in LMM this number is almost always misleading. SG&A ($7.3M here, including $2.0M of owner compensation) carries discretionary spending and perks that will change under new ownership. Interest expense reflects the current owner's debt choices, not what a buyer would structure. Depreciation is a non-cash charge. That is why PE strips all of this out and works with EBITDA and Adjusted EBITDA instead. The next two exercises show exactly how.",
            zones: [
              { id: "numerator", correctIds: ["net-income"], hint: "What is the bottom line?" },
              { id: "denominator", correctIds: ["revenue"], hint: "Divide by what?" }
            ],
            draggables: [
              { id: "revenue", label: "Revenue", value: "$32.5M" },
              { id: "gross-profit", label: "Gross Profit", value: "$11.7M" },
              { id: "net-income", label: "Net Income", value: "$3.1M" },
              { id: "cogs", label: "COGS", value: "$20.8M" },
              { id: "sga", label: "SG&A", value: "$7.3M" }
            ],
            supplementalItems: []
          }
        ]
      },
      {
        id: "s1c",
        title: "1C. EBITDA",
        summary: "Build operating earnings from net income by adding back interest, taxes, depreciation, and amortization.",
        objectives: [
          "Understand why PE uses EBITDA instead of net income",
          "Identify the four items EBITDA strips out",
          "Calculate Summit's EBITDA from scratch",
        ],
        skillTags: ["EBITDA", "Earnings", "Summit HVAC"],
        timeEstimate: 8,
        suggestedQuestions: [
          "Why do PE investors focus on EBITDA instead of net income?",
          "What does each letter in EBITDA actually represent?",
        ],
        blocks: [
          {
            type: "text",
            content: "EBITDA strips out capital structure (Interest), tax strategy (Taxes), and non-cash accounting charges (Depreciation, Amortization) to reveal the operating earnings of the business. It is the starting point for valuation in virtually every PE deal."
          },
          {
            type: "text",
            content: "The formula starts with Net Income and adds back four items. Note: Taxes are not a separate line on Summit's P&L because the company is a pass-through entity (taxes are paid at the owner level), so the tax add-back is $0.0M here. The slot still belongs in the formula: for a C-corp target it would carry a real number."
          },
          {
            type: "calculationExercise",
            id: "ex-1c-calc",
            layout: "addition",
            instruction: "Build the EBITDA formula. Start with Net Income, then add back the four items that EBITDA removes.",
            resultLabel: "EBITDA",
            resultValue: "$4.6M",
            explanation: "EBITDA of $4.6M on $32.5M revenue gives a 14.2% EBITDA margin. This is the operating earnings before any adjustments. But this is not the number PE uses to value the business. Discretionary spending buried in SG&A, perks, and one-time costs still need to be added back. That is the next step: Adjusted EBITDA.",
            zones: [
              { id: "base", correctIds: ["net-income"], hint: "Start with the bottom line" },
              { id: "add1", correctIds: ["interest", "taxes", "depreciation", "amortization"], hint: "Add back..." },
              { id: "add2", correctIds: ["interest", "taxes", "depreciation", "amortization"], hint: "Add back..." },
              { id: "add3", correctIds: ["interest", "taxes", "depreciation", "amortization"], hint: "Add back..." },
              { id: "add4", correctIds: ["interest", "taxes", "depreciation", "amortization"], hint: "Add back..." }
            ],
            draggables: [
              { id: "net-income", label: "Net Income", value: "$3.1M" },
              { id: "interest", label: "Interest", value: "$0.3M" },
              { id: "taxes", label: "Taxes", value: "$0.0M" },
              { id: "depreciation", label: "Depreciation", value: "$1.1M" },
              { id: "amortization", label: "Amortization", value: "$0.1M" },
              { id: "revenue", label: "Revenue", value: "$32.5M" },
              { id: "gross-profit", label: "Gross Profit", value: "$11.7M" }
            ],
            supplementalItems: [
              { id: "taxes", label: "Taxes", value: "$0.0M", note: "Taxes are not a separate line on this P&L. Summit is a pass-through entity, so entity-level taxes are $0. The add-back slot still belongs in the EBITDA formula." }
            ]
          }
        ]
      },
      {
        id: "s1d",
        title: "1D. Adjusted EBITDA",
        summary: "Find the add-backs hiding in SG&A and see which ones a buyer will accept.",
        objectives: [
          "Understand the difference between EBITDA and Adjusted EBITDA",
          "Explore SG&A to find hidden add-backs",
          "Calculate Summit's adjusted EBITDA",
          "Learn why owner comp is the most contested add-back",
        ],
        skillTags: ["Adjusted EBITDA", "Add-backs", "SG&A", "Summit HVAC"],
        timeEstimate: 10,
        suggestedQuestions: [
          "What's the difference between EBITDA and Adjusted EBITDA?",
          "How do you spot legitimate vs aggressive add-backs?",
        ],
        blocks: [
          {
            type: "text",
            content: "Adjusted EBITDA is the number PE uses to value a business. It takes EBITDA and adds back costs that will not continue under new ownership. These add-backs are where the art of LMM analysis lives. Legitimate add-backs can double the effective profitability; aggressive ones are a red flag."
          },
          {
            type: "text",
            content: "But where are the add-backs hiding? In LMM businesses, most of them are buried inside SG&A. The $7.3M shown here is $5.3M of SG&A plus $2.0M of owner compensation, which the practice case breaks out on its own line. Click on the SG&A line in the P&L to see what is inside, then drag the legitimate add-backs into the equation."
          },
          {
            type: "calculationExercise",
            id: "ex-1d-calc",
            layout: "addition",
            instruction: "Explore SG&A to find the add-backs, then build the Adjusted EBITDA formula.",
            resultLabel: "Adjusted EBITDA",
            resultValue: "$5.5M",
            explanation: "The $0.9M in add-backs takes EBITDA from $4.6M to $5.5M, a 20% increase. At a typical 5-6x multiple, that $0.9M in add-backs is worth $4.5-5.4M in enterprise value. This is why digging into SG&A is critical.\n\nYou may have noticed the biggest line hiding in SG&A: Owner Compensation at $2.0M. A replacement GM might cost $250K, making the excess roughly $1.75M. So why is it not in the formula above? Owner comp is almost always the most contested add-back in a deal. Sellers argue their full salary should be added back; buyers argue only the excess above a market replacement is legitimate. The gap between $2.0M and $250K is where negotiations get heated. Many deals include an earn-out or consulting agreement specifically to bridge this disagreement. In practice, the owner comp add-back is negotiated separately from the 'clean' add-backs like perks and one-time costs.",
            zones: [
              { id: "base", correctIds: ["ebitda"], hint: "Start with EBITDA" },
              { id: "add1", correctIds: ["owner-perks", "one-time", "above-market-rent"], hint: "Add-back" },
              { id: "add2", correctIds: ["owner-perks", "one-time", "above-market-rent"], hint: "Add-back" },
              { id: "add3", correctIds: ["owner-perks", "one-time", "above-market-rent"], hint: "Add-back" }
            ],
            draggables: [
              { id: "ebitda", label: "EBITDA", value: "$4.6M" },
              { id: "owner-comp-line", label: "Owner Compensation", value: "$2.0M", rejectMessage: "Not yet. Owner compensation is the most contested add-back in any deal. A replacement CEO might cost $250K, making the excess ~$1.75M. But how much of that excess is truly avoidable is a negotiation point, not a clean add-back. Sellers argue the full salary disappears; buyers argue a professional CEO still costs real money. This gets negotiated separately from the 'clean' add-backs like perks and one-time costs." },
              { id: "owner-perks", label: "Owner Perks", value: "$0.4M" },
              { id: "one-time", label: "One-Time Expenses", value: "$0.3M" },
              { id: "above-market-rent", label: "Above-Market Rent", value: "$0.2M" }
            ],
            sgaBreakdown: [
              { id: "owner-comp-line", label: "Owner Compensation", value: "$2.0M", isAddBack: true },
              { id: "owner-perks", label: "Owner Perks", value: "$0.4M", isAddBack: true },
              { id: "one-time", label: "One-Time Legal/Consulting", value: "$0.3M", isAddBack: true },
              { id: "above-market-rent", label: "Above-Market Rent", value: "$0.2M", isAddBack: true },
              { id: "sales-marketing", label: "Sales & Marketing", value: "$2.1M" },
              { id: "office-admin", label: "Office & Admin", value: "$2.3M" }
            ],
            supplementalItems: [
              { id: "ebitda", label: "EBITDA", value: "$4.6M", note: "Calculated in the previous exercise: Net Income + Interest + Taxes + Depreciation + Amortization" }
            ]
          }
        ]
      }
    ]
  },

  // ===== SECTION 2: FIRST-PASS SCREENING METRICS =====
  {
    id: "s2",
    title: "2. First-Pass Screening Metrics",
    subsections: [
      {
        id: "s2a",
        title: "2A. The Seven Key Metrics",
        summary: "Seven metrics that screen a deal in under 10 minutes, run on two real cases.",
        objectives: [
          "Learn the seven metrics that screen a deal in 10 minutes",
          "Screen Precision CNC against the benchmarks",
          "Screen BrightSmile Dental and make a go/no-go call",
        ],
        skillTags: ["Screening", "Benchmarks", "Precision CNC", "BrightSmile"],
        timeEstimate: 12,
        suggestedQuestions: [
          "Which of the seven metrics would you check first and why?",
          "How do these metrics differ between industries?",
        ],
        blocks: [
          {
            type: "text",
            content: "When a deal hits your desk, you need to quickly assess whether it is worth a deeper look. These seven metrics let you screen a business in under 10 minutes. Each one tests a different dimension of business quality. No single metric is a deal-breaker on its own, but together they paint a clear picture."
          },
          {
            type: "metricTable",
            headers: ["Metric", "Formula", "LMM Rule of Thumb", "Why It Matters"],
            rows: [
              ["Revenue", "Total sales", "$10-75M", "Below $10M is usually too small for institutional PE. Above $75M attracts larger, more competitive funds."],
              ["Revenue Growth", "(Current - Prior) / Prior", "5-15% organic", "Shows demand trajectory. Declining revenue is a yellow flag. Hyper-growth may not be sustainable."],
              ["Gross Margin", "Gross Profit / Revenue", "Varies by industry", "Indicates pricing power and direct cost control. Compare within industry, not across."],
              ["Adjusted EBITDA Margin", "Adj. EBITDA / Revenue", "15-25% (services), 5-10% (distribution)", "The core profitability metric in PE. Higher margins mean more room for debt service and value creation."],
              ["Customer Concentration", "Top customer % of revenue", "Under 20%", "Above 20% is a red flag. 35% or more is often a deal-breaker. One customer leaving could destroy the business."],
              ["Recurring Revenue %", "Contracted/repeat revenue / Total", "Above 50% preferred", "Recurring revenue is more predictable and commands higher multiples."],
              ["Leverage (Debt/EBITDA)", "Total Debt / Adj. EBITDA", "Under 3x comfortable", "Above 4x is highly leveraged. Indicates risk and limits future borrowing capacity."]
            ]
          },
          {
            type: "text",
            content: "Let's practice screening. Below are the key metrics for Precision CNC Solutions. Review them and then answer the screening question."
          },
          {
            type: "companyData",
            companyId: "precision-manufacturing",
            view: "metrics"
          },
          {
            type: "exercise",
            id: "ex-2a-1",
            q: "Based on the seven screening metrics, would Precision CNC pass your first-pass screen? Which metrics are strong and which raise concerns?",
            inputMode: "qualitative",
            answer: "Precision mostly passes with flying colors. Strong: Revenue of $12.8M is in range. Revenue growth of 14.3% is excellent. Gross margin of 43% is exceptional for manufacturing. Adjusted EBITDA margin of 32.4% is elite. Recurring revenue at 45% sits just under the 50% preference. Leverage at ~0.5x is very conservative. Concerns: Customer concentration at 28% is above the 20% threshold. Revenue at $12.8M is on the smaller end. The customer concentration is the one red flag that warrants investigation, but everything else is strong enough to move to a deeper look."
          },
          {
            type: "companyData",
            companyId: "bright-dental",
            view: "metrics"
          },
          {
            type: "exercise",
            id: "ex-2a-2",
            q: "Now screen BrightSmile Dental Partners using the same seven metrics. Look at its key metrics above and decide: pass or investigate further?",
            inputMode: "qualitative",
            answer: "BrightSmile screens well for a roll-up: Revenue $9.8M (slightly below LMM threshold but growing fast at 32.4%). Gross margin 55.1% is excellent for dental. Adjusted EBITDA margin 25.5% is strong. Customer concentration 3% is ideal (diversified patient base). Recurring revenue 70% (patients return every 6 months). Leverage 2.0x is comfortable. The concern: $9.8M revenue is technically below the $10M floor, but the 32% growth rate means it will cross that threshold within a quarter. Also, how much of that growth is organic vs. acquired? And $0.4M of other income sits inside that EBITDA; strip it (3E shows why) and the adjusted margin is closer to 21%. Worth a deeper look, but it screens in."
          }
        ]
      },
      {
        id: "s2b",
        title: "2B. Working Capital Metrics",
        summary: "Turn a balance sheet into NWC, DSO, DIO, DPO, and the cash conversion cycle.",
        objectives: [
          "Calculate net working capital (textbook and operating definitions)",
          "Calculate DSO, DIO, DPO, and the cash conversion cycle",
          "Apply working capital analysis to Coastal Fresh Foods",
          "Assess whether working capital helps or hurts the business",
        ],
        skillTags: ["Working Capital", "NWC", "DSO", "DPO", "CCC", "Coastal Foods"],
        timeEstimate: 20,
        suggestedQuestions: [
          "Why is working capital a hidden trap in LMM acquisitions?",
          "How do DSO, DPO, and DIO interact?",
        ],
        blocks: [
          {
            type: "text",
            content: "Working capital is cash tied up in day-to-day operations. It is the money locked in inventory and owed by customers (AR), offset by money owed to suppliers (AP). In PE deals, working capital determines how much cash a buyer needs at close beyond the purchase price, and whether the business generates or consumes cash as it grows."
          },
          {
            type: "text",
            content: "Start with the formula. Two definitions matter, and the difference shows up the first time you talk price with a seller. Textbook NWC is Current Assets minus Current Liabilities. Operating NWC, the version PE actually uses in deals, is AR + Inventory minus AP. The operating version strips out cash and short-term debt because those get handled separately in the purchase agreement (cash-free, debt-free close). Whenever you hear 'NWC peg,' assume operating NWC unless told otherwise."
          },
          {
            type: "metricTable",
            headers: ["Definition", "Formula", "When to Use"],
            rows: [
              ["Textbook NWC", "Current Assets - Current Liabilities", "Liquidity analysis, financial reporting, covenant calcs"],
              ["Operating NWC (PE)", "AR + Inventory - AP", "Deal mechanics, NWC peg, modeling growth capital needs"]
            ]
          },
          {
            type: "text",
            content: "Worked example on Coastal. Current Assets = $0.4M cash + $6.8M AR + $3.2M inventory + $0.2M other = $10.6M. Current Liabilities = $5.1M AP + $1.2M current debt + $0.8M accrued = $7.1M. Textbook NWC = $10.6M - $7.1M = $3.5M. Operating NWC = $6.8M + $3.2M - $5.1M = $4.9M. The operating figure is larger here because Coastal carries more current debt than cash. Anchor any peg conversation with the seller around the $4.9M number, not the $3.5M."
          },
          {
            type: "exercise",
            id: "ex-2b-nwc-calc",
            q: "Using Coastal's balance sheet above, calculate operating NWC. Show your work.",
            inputMode: "quantitative",
            expected: { value: 4.9, unit: "$M", label: "Operating NWC" },
            answer: "Operating NWC = AR + Inventory - AP = $6.8M + $3.2M - $5.1M = $4.9M. That is roughly 10% of $48.2M revenue, in the middle of the 5-15% healthy range. It signals Coastal needs meaningful cash to fund growth, and it is the figure to anchor a working capital peg discussion around at close."
          },
          {
            type: "text",
            content: "Now that you know the dollar number, decompose it. NWC is a snapshot. The ratios below tell you why it is that size and whether it is improving or decaying."
          },
          {
            type: "metricTable",
            headers: ["Metric", "Formula", "Healthy Range (Rule of Thumb)", "Watch For"],
            rows: [
              ["DSO (Days Sales Outstanding)", "(AR / Revenue) x 365", "30-45 days", "Above 50 means slow-paying customers or loose collection practices"],
              ["DIO (Days Inventory Outstanding)", "(Inventory / COGS) x 365", "Industry-specific", "Rising DIO means inventory is building up. Could signal slowing demand."],
              ["DPO (Days Payable Outstanding)", "(AP / COGS) x 365", "30-45 days", "Higher is better (you are using supplier money). But very high DPO may strain relationships."],
              ["Cash Conversion Cycle", "DSO + DIO - DPO", "Lower is better", "Negative CCC means the business gets paid before it pays suppliers. Rare but excellent."],
              ["NWC % of Revenue", "NWC / Revenue", "5-15%", "Higher means the business needs more cash as it grows. Important for modeling growth capital needs."]
            ]
          },
          {
            type: "text",
            content: "Let's calculate DSO, DIO, DPO, and the cash conversion cycle for Coastal Fresh Foods using their balance sheet and income statement."
          },
          {
            type: "companyData",
            companyId: "coastal-foods",
            view: "income"
          },
          {
            type: "companyData",
            companyId: "coastal-foods",
            view: "balance"
          },
          {
            type: "exercise",
            id: "ex-2b-dso",
            q: "Using the financials above, calculate Coastal's DSO (Days Sales Outstanding).",
            inputMode: "quantitative",
            expected: { value: 51.5, unit: "days", label: "DSO" },
            answer: "DSO = ($6.8M / $48.2M) x 365 = 51.5 days. Above the 45-day benchmark, meaning slow-paying customers or loose collection practices."
          },
          {
            type: "exercise",
            id: "ex-2b-dio",
            q: "Calculate Coastal's DIO (Days Inventory Outstanding).",
            inputMode: "quantitative",
            expected: { value: 29.9, unit: "days", label: "DIO" },
            answer: "DIO = ($3.2M / $39.0M) x 365 = 29.9 days. Reasonable for food distribution where inventory turns quickly due to perishability."
          },
          {
            type: "exercise",
            id: "ex-2b-dpo",
            q: "Calculate Coastal's DPO (Days Payable Outstanding).",
            inputMode: "quantitative",
            expected: { value: 47.7, unit: "days", label: "DPO" },
            answer: "DPO = ($5.1M / $39.0M) x 365 = 47.7 days. They are stretching supplier payments, which helps cash flow but could strain relationships."
          },
          {
            type: "exercise",
            id: "ex-2b-ccc",
            q: "Using your calculations above, what is Coastal's Cash Conversion Cycle?",
            inputMode: "quantitative",
            expected: { value: 33.7, unit: "days", label: "Cash conversion cycle" },
            answer: "CCC = 51.5 + 29.9 - 47.7 = 33.7 days. Cash is tied up for about 34 days between paying suppliers and collecting from customers."
          },
          {
            type: "exercise",
            id: "ex-2b-wc-assessment",
            q: "Is working capital helping or hurting Coastal's business? Why?",
            inputMode: "qualitative",
            answer: "Working capital is hurting the business. The main problem is DSO at 51.5 days. They are collecting slowly from customers while carrying 30 days of perishable inventory. Every day of DSO improvement on $48.2M revenue frees up ~$132K in cash. The high DPO (47.7 days) partially offsets this, but stretching suppliers in food distribution risks losing preferred pricing or priority allocation."
          }
        ]
      }
    ]
  },

  // ===== SECTION 3: DD DEEP-DIVE =====
  {
    id: "s3",
    title: "3. Due Diligence Deep-Dive",
    subsections: [
      {
        id: "s3a",
        title: "3A. Revenue Quality",
        summary: "Tell durable revenue from fragile revenue, and see why recurring percentage alone misleads.",
        objectives: [
          "Distinguish high-quality vs low-quality revenue",
          "Compare Summit vs Apex on revenue durability",
          "Understand why recurring % alone is misleading",
        ],
        skillTags: ["Revenue Quality", "Recurring Revenue", "Summit HVAC", "Apex Logistics"],
        timeEstimate: 10,
        suggestedQuestions: [
          "What makes revenue 'high quality' vs 'low quality'?",
          "How does customer concentration affect revenue quality?",
        ],
        blocks: [
          {
            type: "text",
            content: "Not all revenue is created equal. A dollar of recurring, contracted revenue from a diversified customer base is worth far more than a dollar of one-time, project-based revenue from a single customer. Revenue quality determines the multiple a buyer will pay."
          },
          {
            type: "text",
            content: "Key dimensions of revenue quality:"
          },
          {
            type: "lineItemTable",
            headers: ["Dimension", "Higher Quality", "Lower Quality"],
            rows: [
              ["Recurring vs. One-Time", "Contracted, subscription, maintenance agreements", "Project-based, one-off sales, seasonal spikes"],
              ["Customer Concentration", "No customer above 10% of revenue", "Top customer above 20% of revenue"],
              ["Organic vs. Acquired", "Same-store growth from existing operations", "Growth entirely from acquisitions (purchased revenue)"],
              ["Pricing Power", "Regular price increases accepted by customers", "Race-to-the-bottom pricing, low switching costs"],
              ["Contract Length", "Multi-year agreements with auto-renewal", "Month-to-month or purchase-order-based"]
            ]
          },
          {
            type: "text",
            content: "Let's analyze revenue quality for two very different businesses. First, look at Summit's metrics (35% recurring, 12% customer concentration) versus Apex's (55% recurring, 35% customer concentration)."
          },
          {
            type: "companyData",
            companyId: "summit-hvac",
            view: "metrics"
          },
          {
            type: "companyData",
            companyId: "apex-logistics",
            view: "metrics"
          },
          {
            type: "exercise",
            id: "ex-3a-1",
            q: "Compare the revenue quality of Summit HVAC vs. Apex Logistics. Which has higher-quality revenue and why? Consider recurring %, customer concentration, and growth trajectory.",
            inputMode: "qualitative",
            answer: "Summit has higher-quality revenue despite lower recurring %. Summit: 35% recurring (service contracts), 12% customer concentration (highly diversified), 15.7% growth. Apex: 55% recurring, but 35% concentration with a single e-commerce customer and revenue is declining at -8.6%. Apex's higher recurring % is misleading because it is concentrated in one relationship. If that customer leaves, 35% of revenue goes with it: about $3.6M of gross profit at Apex's 27% margin, against $4.55M of adjusted EBITDA. What is left does not cover the $1.4M interest bill. Summit's diversified, growing revenue base is fundamentally more durable even though less of it is technically 'recurring.' Revenue quality is about durability, not just contractual structure."
          }
        ]
      },
      {
        id: "s3b",
        title: "3B. EBITDA Quality",
        summary: "Rank add-backs from most to least defensible and spot recurring costs in disguise.",
        objectives: [
          "Rank add-backs from most to least defensible",
          "Compare add-back profiles across Summit and Precision",
          "Evaluate BrightSmile's $500K one-time claim",
          "Spot recurring costs disguised as adjustable",
        ],
        skillTags: ["EBITDA Quality", "Add-backs", "Summit HVAC", "Precision CNC", "BrightSmile"],
        timeEstimate: 12,
        suggestedQuestions: [
          "How can EBITDA be high but 'low quality'?",
          "What are the red flags in Summit's EBITDA?",
          "When does an add-back cross the line from legitimate to aggressive?",
        ],
        blocks: [
          {
            type: "text",
            content: "EBITDA quality analysis asks: are the add-backs legitimate, and does EBITDA translate into real cash? In LMM deals, sellers and brokers often inflate adjusted EBITDA through aggressive add-backs. Your job is to distinguish between genuine one-time costs and recurring expenses being disguised as adjustable."
          },
          {
            type: "text",
            content: "Why it matters: add-backs directly bridge reported EBITDA and the run-rate earnings a PE buyer underwrites. They also drive enterprise value mechanically. A $500K add-back at a 6x multiple creates $3M of EV. Aggressive or unsupported add-backs are a leading source of post-close disputes in LMM deals."
          },
          {
            type: "text",
            content: "How to spot the suspect ones: owner compensation above market rate (common in founder-led businesses), 'one-time' expenses that recur suspiciously often, related-party transactions (rent or consulting fees to family members), and pro forma adjustments with no historical basis."
          },
          {
            type: "text",
            content: "Red flags at the portfolio level: add-backs exceed 30% of reported EBITDA. More than 3 categories of adjustments. No documentation or third-party validation. 'One-time' costs that appeared in prior years too."
          },
          {
            type: "text",
            content: "The add-back spectrum, from most to least defensible:"
          },
          {
            type: "lineItemTable",
            headers: ["Add-Back Type", "Defensibility", "Common Example"],
            rows: [
              ["Truly one-time legal/settlement", "High", "A one-time lawsuit settlement that is resolved and non-recurring."],
              ["Above-market rent", "High", "Owner owns the building and overcharges the company. Check it against lease comps and reset the lease at close."],
              ["Owner perks", "Medium-High", "Personal car, club memberships, family members on payroll who do not work."],
              ["Owner excess compensation", "Medium (contested)", "Owner takes $2M but a GM costs $250K. The principle is sound; the size of the $1.75M excess is what gets fought over, so it is negotiated separately from the clean add-backs."],
              ["'One-time' integration costs", "Low (in roll-ups)", "If the strategy is to keep acquiring, integration costs are the cost of doing business."],
              ["Non-recurring revenue adjustments", "Low", "Removing a 'bad' year or adding back 'lost' customers. These are red flags."]
            ]
          },
          {
            type: "text",
            content: "Two contrasting profiles. Summit HVAC is heavy on owner-related add-backs, Precision CNC is light. Look at each before tackling the BrightSmile case."
          },
          {
            type: "companyData",
            companyId: "summit-hvac",
            view: "income"
          },
          {
            type: "text",
            content: "Summit's owner takes $2.0M in compensation plus $400K in perks, with $300K in one-time expenses and $200K in above-market rent. The clean add-backs total $900K, pushing EBITDA from $4.6M to $5.5M adjusted. If you also normalize owner comp to a $250K GM replacement, adjusted EBITDA could reach $7.25M ($5.5M plus the $1.75M excess of the $2.0M salary over a $250K GM; the perks are already in the $5.5M, so do not count them twice). Owner comp is almost always negotiated separately."
          },
          {
            type: "companyData",
            companyId: "precision-manufacturing",
            view: "income"
          },
          {
            type: "text",
            content: "Precision has $300K in owner perks, $100K in one-time expenses, and $150K in above-market rent. These add-backs are modest relative to EBITDA ($3.6M to $4.15M), which is a positive signal. The owner's technical expertise is the bigger concern here, not the add-back quality."
          },
          {
            type: "text",
            content: "BrightSmile Dental wants to add back $500K, which the seller's CIM labels as 'one-time integration and deal costs from 2025 acquisitions.' Let's examine their income statement and decide if that label holds up."
          },
          {
            type: "companyData",
            companyId: "bright-dental",
            view: "income"
          },
          {
            type: "exercise",
            id: "ex-3b-1",
            q: "BrightSmile is a dental roll-up that grew 32% last year, partly through acquisition. The seller presents $500K as 'one-time integration and deal costs from 2025 acquisitions' and wants it added back to EBITDA. Should you accept this add-back at face value? What questions would you ask?",
            inputMode: "qualitative",
            answer: "You should NOT accept it at face value. BrightSmile's entire growth strategy is acquisitions, so deal costs, legal fees, and integration expenses are the cost of executing that strategy, not a one-time anomaly. If they keep acquiring, these costs will recur every year. Questions to ask: (1) What exactly is in the $500K? Break it out line by line. (2) What were 'one-time' costs in 2024? If they were $300-500K then, the pattern proves they are recurring. (3) How many acquisitions are planned in the next 2 years? (4) What is the expected cost per acquisition? A reasonable approach: accept maybe 50% of the add-back (for truly non-recurring items like a specific legal matter) and treat the rest as ongoing costs."
          },
          {
            type: "notes",
            id: "notes-3b"
          }
        ]
      },
      {
        id: "s3c",
        title: "3C. Working Capital in DD",
        summary: "How a working capital peg moves the purchase price at close.",
        objectives: [
          "Understand working capital peg mechanics",
          "Calculate the close adjustment for Coastal's NWC",
          "Spot channel-stuffing red flags in AR spikes",
        ],
        skillTags: ["Working Capital", "NWC Peg", "DD", "Coastal Foods"],
        timeEstimate: 10,
        suggestedQuestions: [
          "Why does working capital need special attention during due diligence?",
          "What working capital adjustments would you make for Summit?",
        ],
        blocks: [
          {
            type: "text",
            content: "In due diligence, working capital analysis goes beyond calculating ratios. The key question becomes: what is the 'normal' level of working capital this business needs, and who pays for any excess or deficit at close? Most PE deals include a working capital peg, a target amount of net working capital that the seller must deliver at closing."
          },
          {
            type: "text",
            content: "Working capital peg mechanics:"
          },
          {
            type: "lineItemTable",
            headers: ["Concept", "What It Means", "Impact"],
            rows: [
              ["NWC Peg", "Agreed-upon 'normal' NWC level, usually a trailing 12-month average", "Sets the baseline for the close adjustment"],
              ["NWC at Close > Peg", "Business has more working capital than agreed", "Seller gets the excess added to purchase price"],
              ["NWC at Close < Peg", "Business has less working capital than agreed", "Purchase price is reduced by the shortfall"],
              ["NWC Collar", "A range around the peg (e.g. +/- $100K) where no adjustment is made", "Prevents trivial adjustments from creating disputes"]
            ]
          },
          {
            type: "text",
            content: "Let's look at Coastal's working capital situation more carefully. They have significant AR and inventory relative to their revenue."
          },
          {
            type: "companyData",
            companyId: "coastal-foods",
            view: "balance"
          },
          {
            type: "exercise",
            id: "ex-3c-1",
            q: "You are acquiring Coastal Fresh Foods. The peg is operating NWC (AR + Inventory - AP) at $4.9M, in line with the trailing average. At close, AR has spiked from $6.8M to $7.5M while inventory ($3.2M) and AP ($5.1M) are unchanged. There is no collar. What happens to the purchase price, and what would concern you about that AR spike?",
            inputMode: "qualitative",
            answer: "Operating NWC at close = $7.5M + $3.2M - $5.1M = $5.6M. Less the $4.9M peg = $700K excess, so the buyer pays $700K more than the base purchase price. (Cash and debt stay out of the peg; they settle separately in a cash-free, debt-free close.) But you should be very concerned about why AR spiked. Possible explanations: (1) The seller stuffed the channel, shipping orders early to inflate revenue before close. (2) A major customer is not paying, so AR is growing but may not be collectible. (3) Seasonal timing (legitimate). In DD, you would demand an AR aging schedule to see if the spike is in current receivables (fine) or aging receivables (bad). You might also negotiate a holdback or escrow tied to collection of the excess AR within 90 days post-close."
          }
        ]
      },
      {
        id: "s3d",
        title: "3D. Leverage & Capital Structure",
        summary: "How much debt a business can carry, and when adding more is a mistake.",
        objectives: [
          "Understand leverage levels from conservative to distressed",
          "Calculate leverage ratios for Precision and Apex",
          "Assess additional debt capacity for each business",
        ],
        skillTags: ["Leverage", "Debt/EBITDA", "Capital Structure", "Precision CNC", "Apex"],
        timeEstimate: 10,
        suggestedQuestions: [
          "Why does debt-to-EBITDA matter for PE acquisitions?",
          "What leverage ratio would be appropriate for Summit?",
        ],
        blocks: [
          {
            type: "text",
            content: "Leverage is the amount of debt relative to earnings. In PE, leverage is the tool that amplifies returns. Buy a business with part debt and part equity, grow EBITDA, pay down the debt, and sell. The equity holders capture a disproportionate share of the value creation. But leverage also amplifies risk. If EBITDA declines, debt payments stay the same and the equity gets wiped out."
          },
          {
            type: "metricTable",
            headers: ["Leverage Level", "Debt/EBITDA (Rule of Thumb)", "Risk Profile", "Typical Situation"],
            rows: [
              ["Conservative", "Under 2.0x", "Low risk, lower returns", "Family businesses, owner-funded growth"],
              ["Moderate", "2.0-3.5x", "Balanced risk/return", "Typical PE acquisition leverage"],
              ["Aggressive", "3.5-5.0x", "Higher risk, higher potential return", "Competitive auctions, strong cash flow businesses"],
              ["Highly Leveraged", "Above 5.0x", "High risk of distress", "Sponsor-to-sponsor deals, special situations"]
            ]
          },
          {
            type: "text",
            content: "Let's compare the capital structures of Precision CNC (low leverage) and Apex Logistics (moderate-to-high leverage) and understand what that means for each deal."
          },
          {
            type: "companyData",
            companyId: "precision-manufacturing",
            view: "metrics"
          },
          {
            type: "companyData",
            companyId: "apex-logistics",
            view: "metrics"
          },
          {
            type: "exercise",
            id: "ex-3d-1",
            q: "Calculate the leverage ratio for both Precision CNC and Apex Logistics. If you were acquiring each business, how much additional debt could you put on, and what would concern you about leveraging each one?",
            inputMode: "qualitative",
            answer: "Precision CNC: Total debt $2.1M ($0.3M current + $1.8M LT) / $4.15M Adj. EBITDA = 0.5x leverage. Extremely conservative. You could add roughly $10M of debt to reach 3.0x ($12.5M total), giving significant acquisition firepower. Precision's 32.4% EBITDA margins and 43% gross margins mean strong debt service coverage. Risk: customer concentration at 28% means a customer loss could impair the ability to service debt. Apex: Total debt $8.6M ($2.1M + $6.5M) / $4.55M Adj. EBITDA = 1.9x leverage. Already moderate. Theoretical capacity to 3.5x = $15.9M total, so ~$7.3M more. But you should NOT lever up Apex further. Revenue is declining 8.6%, and FCF conversion is weak: Cash from Operations of $3.4M (NI $0.6M + D&A $2.0M + ΔWC $0.8M) less CapEx of $2.5M leaves only $0.9M of FCF, or roughly 20% of $4.55M Adj. EBITDA. Combine that with 35% customer concentration and EBITDA could collapse. Adding more debt to a declining-revenue, capital-intensive business with a concentrated customer base is a recipe for distress."
          }
        ]
      },
      {
        id: "s3e",
        title: "3E. Quality of Earnings",
        summary: "Test whether reported earnings will repeat, and find the other income hiding in EBITDA.",
        objectives: [
          "Understand what a QoE is and is not, and who commissions it",
          "Use proof of cash as the spine of every earnings analysis",
          "Spot the other-income trap hiding inside reported EBITDA",
          "Run a QoE-style haircut on Coastal's claimed adjusted EBITDA",
        ],
        skillTags: ["Quality of Earnings", "QoE", "Proof of Cash", "EBITDA Quality", "Coastal Foods"],
        timeEstimate: 14,
        suggestedQuestions: [
          "What is the difference between a sell-side and a buy-side QoE?",
          "Why does other income distort EBITDA even though nobody added it back?",
        ],
        blocks: [
          {
            type: "text",
            content: "A quality-of-earnings analysis is not an audit. An audit checks whether the financials comply with accounting standards. A QoE asks a narrower, sharper question: do the reported earnings reflect sustainable, recurring economics, or are they propped up by items that will not repeat under new ownership? It is the single most important piece of financial diligence in an LMM deal, and it is where most price renegotiations start."
          },
          {
            type: "text",
            content: "Two flavors, and knowing which one you are reading matters. A sell-side QoE is commissioned by the seller before market. It controls the narrative, frames the add-backs favorably, and gives the banker a number to anchor on. A buy-side QoE is commissioned by the buyer during exclusivity; it feeds directly into the final price and the reps the seller signs. Both are run by the transaction advisory groups inside accounting firms, not the deal team. As a rule of thumb, budget $40-100K and 3-5 weeks in the LMM, usually inside the exclusivity window."
          },
          {
            type: "text",
            content: "Proof of cash is the spine of every QoE. You tie reported revenue and EBITDA back to actual bank deposits and disbursements, month by month, and reconcile the difference. It catches channel stuffing, undisclosed side agreements, revenue-recognition games, and outright fabrication. This matters most in the LMM, where financials are usually reviewed or compiled rather than audited. When the books have never had a hard external check, proof of cash is where the surprises surface."
          },
          {
            type: "lineItemTable",
            headers: ["QoE Focus Area", "What It Tests", "Classic Finding"],
            rows: [
              ["Proof of cash", "Reported revenue and EBITDA tie to bank deposits and disbursements month by month", "Revenue on the P&L that never shows up in the bank"],
              ["Revenue recognition", "Timing, bill-and-hold arrangements, percentage-of-completion assumptions", "Revenue pulled forward or booked before it is earned"],
              ["Non-operating and one-time items", "Whether gains and windfalls have crept into operating earnings", "A litigation recovery sitting inside EBITDA"],
              ["Add-back validation", "Whether each claimed add-back is truly non-recurring and supportable", "'One-time' costs that appear every year"],
              ["Related-party transactions", "Rent, wages, or fees paid to owners, family, or affiliated entities", "Below-market rent that will reset to market post-close"],
              ["D&A and capitalization policy", "Whether costs are capitalized to keep them off the P&L", "Repairs capitalized as assets to inflate earnings"],
              ["Cutoff testing", "Whether transactions land in the correct period around period ends", "December sales dated into a strong Q4, returns dated into Q1"]
            ]
          },
          {
            type: "text",
            content: "The other-income trap is the one that catches trained analysts. EBITDA is built up from net income (NI plus interest, taxes, depreciation, and amortization). It is not built up from operating income. That means anything sitting in other income rides along inside EBITDA unless someone deliberately strips it out. Asset-sale gains, insurance recoveries, legal settlements, and pandemic-era windfalls all inflate EBITDA silently. A CIM will rarely volunteer that one of these is in the number, because doing so would lower the headline. You have to go looking."
          },
          {
            type: "companyData",
            companyId: "coastal-foods",
            view: "income"
          },
          {
            type: "text",
            content: "Work Coastal. Net income fell from $0.9M to $0.2M, a $0.7M drop, while revenue grew 5.2%. Walk the bridge: SGA rose $0.5M, depreciation rose $1.0M, interest rose $0.1M, and other income rose $0.9M. Net the four and you get the $0.7M decline exactly ($0.9M of new income minus $1.6M of new costs). A falling bottom line against rising revenue is the flag that pulls a QoE toward two specific line items."
          },
          {
            type: "text",
            content: "Anomaly one, the other-income trap. Coastal booked $0.9M of other income in 2025 against zero in 2024, and it sits inside the reported $2.9M EBITDA. Strip it and operating EBITDA is $2.0M. Add the $1.0M of legitimate add-backs and QoE-adjusted EBITDA is roughly $3.0M, against the $3.9M the CIM claims, a 23% haircut. At 5x, the claim implies $19.5M of enterprise value; the QoE number implies $15.0M. One unexamined line item is a $4.5M price gap."
          },
          {
            type: "text",
            content: "Anomaly two, the depreciation jump. Depreciation doubled from $1.1M to $2.1M against only $0.8M of capex and $5.5M of PP&E. That is unexplained: a useful-life change, a catch-up on prior-year capex expensed late, or book-versus-tax conflation. A QoE demands the fixed asset register either way. Note the irony: the D&A jump does not touch EBITDA (it gets added back), so it does not move the valuation. But it is exactly the kind of unexplained movement that tells you the books need scrutiny before you trust any number on them."
          },
          {
            type: "exercise",
            id: "ex-3e-1",
            q: "The Coastal CIM presents $3.9M of adjusted EBITDA ($2.9M reported plus $1.0M of add-backs). Run your own quality-of-earnings check on that number. What do you find, and what does it do to the price at 5x?",
            inputMode: "qualitative",
            answer: "The reported $2.9M EBITDA contains $0.9M of other income that first appeared in 2025 (zero in 2024). Because EBITDA is built from net income, that non-operating gain rode in without ever being added back. Strip it: operating EBITDA is $2.0M. Add the $1.0M of legitimate add-backs and QoE-adjusted EBITDA is roughly $3.0M, not $3.9M, a 23% haircut. At 5x, that is $15.0M of enterprise value against the $19.5M the CIM implies, a $4.5M price gap from one line. Separately, depreciation doubled ($1.1M to $2.1M) against only $0.8M of capex, which is unexplained and demands the fixed asset register even though it does not move EBITDA. What to demand in diligence: a full breakout of the $0.9M other income (what it is and whether it recurs), the fixed asset register, monthly P&L and proof of cash, and the prior-year add-back history to test whether the 'one-time' costs are actually recurring. Negotiating posture: price off the $3.0M number, or if the seller insists the gain is being misunderstood, structure the disputed turn as an earnout so they carry the burden of proving it recurs."
          },
          {
            type: "notes",
            id: "notes-3e"
          }
        ]
      }
    ]
  },

  // ===== SECTION 4: KEY CONCEPTS =====
  {
    id: "s4",
    title: "4. Key Concepts",
    subsections: [
      {
        id: "s4b",
        title: "4A. LBO Economics",
        summary: "Walk an LBO from entry to exit and check that the cash can fund the debt paydown.",
        objectives: [
          "Understand the three value creation levers in PE",
          "Evaluate LBO viability for TrueNorth vs Ironclad",
          "Build Exit EV and MOIC step by step on a guided TrueNorth deal",
          "Run the same model against Vitality Pet Wellness on your own",
        ],
        skillTags: ["LBO", "MOIC", "Exit EV", "Leverage", "TrueNorth SaaS", "Vitality"],
        timeEstimate: 18,
        suggestedQuestions: [
          "How does leverage amplify returns in an LBO?",
          "What happens to returns if EBITDA grows slower than expected?",
        ],
        blocks: [
          {
            type: "text",
            content: "A leveraged buyout uses a combination of debt and equity to acquire a business. The debt is serviced and paid down using the company's own cash flow. The key insight: because the equity investor funds only part of the price (often 40-60% in the LMM, as a rule of thumb), even modest EBITDA growth produces outsized equity returns."
          },
          {
            type: "text",
            content: "Why it matters: LBO economics explain why PE exists. Leverage amplifies returns when things go right, but it also amplifies losses when they don't. The three levers of PE value creation are EBITDA growth, multiple expansion, and debt paydown."
          },
          {
            type: "text",
            content: "How to evaluate LBO viability: Strong free cash flow to service debt. Predictable, non-cyclical revenue. Low capex requirements. Defensible market position. Multiple pathways to EBITDA growth."
          },
          {
            type: "text",
            content: "Red flags for LBO: High capex relative to EBITDA (reduces cash available for debt service). Cyclical revenue (debt payments don't flex with downturns). Low margins that leave no room for interest expense. Customer concentration that could impair cash flow."
          },
          {
            type: "companyData",
            companyId: "truenorth-saas",
            view: "metrics"
          },
          {
            type: "text",
            content: "TrueNorth is a strong LBO candidate: 78% gross margins, 92% recurring revenue, only $400K in capex. It still takes discipline: free cash flow is about $1.5M, half of adjusted EBITDA, so 3x leverage is serviceable and 4x starts to pinch."
          },
          {
            type: "companyData",
            companyId: "ironclad-construction",
            view: "metrics"
          },
          {
            type: "text",
            content: "Ironclad is a tougher LBO: 18% gross margins leave thin room for debt service. Revenue is project-based (15% recurring), and working capital is volatile. Leverage capacity exists (only 0.6x currently), but the risk of a bad project quarter makes high leverage dangerous."
          },
          {
            type: "text",
            content: "Now walk the math end to end. You acquire TrueNorth at 8x adjusted EBITDA ($3.0M x 8 = $24.0M EV) with 3.0x of leverage: $9.0M of debt and $15.0M of equity. Over a 4-year hold, EBITDA compounds at 20% per year and you pay down $1M of debt a year. At exit, the market pays 10x. (8x is the bottom of the 8-12x software range and assumes a negotiated deal; a competitive process would price TrueNorth off ARR, as 4G covers.)"
          },
          {
            type: "metricTable",
            headers: ["Cash check: can it fund $1M of paydown? ($M)", "Plan, Year 1", "Zero growth, Year 1"],
            rows: [
              ["Adjusted EBITDA", "3.60", "3.00"],
              ["Interest (9% on $9.0M)", "-0.81", "-0.81"],
              ["Taxes (25% of EBITDA less $0.8M D&A less interest)", "-0.50", "-0.35"],
              ["Capex", "-0.48", "-0.40"],
              ["Working capital (grows with revenue)", "-0.55", "0.00"],
              ["Cash available for debt paydown", "1.26", "1.44"]
            ]
          },
          {
            type: "text",
            content: "Step 1 ... compound the growth. Year 4 EBITDA = $3.0M × (1.20)⁴ = $6.22M. Drag the exit multiple and Year 4 EBITDA into the formula to compute Exit EV."
          },
          {
            type: "calculationExercise",
            id: "ex-4b-exit-ev",
            layout: "multiplication",
            pnlLines: [],
            paletteTitle: "TrueNorth ... Exit Inputs",
            instruction: "Build Exit Enterprise Value: which multiple, times which EBITDA?",
            resultLabel: "Exit Enterprise Value",
            resultValue: "$62.2M",
            explanation: "Exit EV = 10x × $6.22M = $62.2M. Two value-creation levers are already at work: EBITDA roughly doubled (the operator's job) and the exit multiple expanded from 8x to 10x (the buyer's narrative + market environment). The third lever ... debt paydown ... shows up in the next step.",
            zones: [
              { id: "left", correctIds: ["exit-multiple"], hint: "Which multiple?" },
              { id: "right", correctIds: ["year4-ebitda"], hint: "Which EBITDA?" }
            ],
            draggables: [
              { id: "exit-multiple", label: "Exit Multiple", value: "10x" },
              { id: "year4-ebitda", label: "Year 4 EBITDA", value: "$6.22M" },
              { id: "year0-ebitda", label: "Year 0 EBITDA", value: "$3.0M", rejectMessage: "Year 0 EBITDA is what you bought against, not what you exit on. Use Year 4 EBITDA after four years of compounded growth ($3.0M × 1.2⁴ = $6.22M)." },
              { id: "entry-multiple", label: "Entry Multiple", value: "8x", rejectMessage: "8x is what you paid at entry. The exit market pays 10x for a larger recurring-revenue business ... that's the multiple expansion lever." }
            ],
            supplementalItems: [
              { id: "exit-multiple", label: "Exit Multiple", value: "10x", note: "Mid-range of the 8-12x rule of thumb for LMM software." },
              { id: "year4-ebitda", label: "Year 4 EBITDA", value: "$6.22M", note: "$3.0M × 1.2⁴. Four years of 20% compound growth." },
              { id: "year0-ebitda", label: "Year 0 EBITDA", value: "$3.0M", note: "Reference only ... what you bought against." },
              { id: "entry-multiple", label: "Entry Multiple", value: "8x", note: "Reference only ... what you paid at entry." }
            ]
          },
          {
            type: "text",
            content: "Step 2 ... bridge from Exit EV to Exit Equity Value. You put on $9.0M of debt at entry and paid down $1M each year for 4 years, leaving $5.0M outstanding. Exit Equity = Exit EV − Remaining Debt = $62.2M − $5.0M = $57.2M. (We skip balance sheet cash for simplicity ... in a real model you'd subtract net debt, not gross.)"
          },
          {
            type: "text",
            content: "Step 3 ... compute MOIC. Multiple on Invested Capital = Exit Equity Value ÷ Initial Equity Invested. Drop the right values into the slots."
          },
          {
            type: "calculationExercise",
            id: "ex-4b-moic",
            layout: "division",
            pnlLines: [],
            paletteTitle: "TrueNorth ... MOIC Inputs",
            instruction: "Build MOIC: what the investor gets back, over what the investor put in.",
            resultLabel: "MOIC",
            resultValue: "3.8x",
            explanation: "MOIC = $57.2M / $15.0M ≈ 3.8x. A $15.0M check became $57.2M of exit proceeds in 4 years, a $42.2M gain. Decompose it: $25.8M came from EBITDA growth ($3.22M × the 8x entry multiple), $12.4M from multiple expansion (2 turns × $6.22M), and $4.0M from debt paydown. If the multiple stayed flat at 8x, exit equity would be $49.8M − $5.0M = $44.8M and MOIC would be ~3.0x. Still strong, but you can see how multiple expansion supercharges returns.",
            zones: [
              { id: "numerator", correctIds: ["exit-equity"], hint: "What comes back?" },
              { id: "denominator", correctIds: ["initial-equity"], hint: "What went in?" }
            ],
            draggables: [
              { id: "exit-equity", label: "Exit Equity", value: "$57.2M" },
              { id: "initial-equity", label: "Initial Equity", value: "$15.0M" },
              { id: "exit-ev", label: "Exit EV", value: "$62.2M", rejectMessage: "Exit EV includes the value owed to lenders. MOIC measures the equity investor's return, so the numerator is Exit Equity Value, after the remaining debt is paid off." },
              { id: "purchase-price", label: "Total Purchase Price", value: "$24.0M", rejectMessage: "Purchase price ($24M EV) includes the debt portion. The PE fund only wrote a check for the equity slice ($15.0M) ... that's what MOIC measures the return on." }
            ],
            supplementalItems: [
              { id: "exit-equity", label: "Exit Equity", value: "$57.2M", note: "Exit EV $62.2M − $5.0M remaining debt." },
              { id: "initial-equity", label: "Initial Equity", value: "$15.0M", note: "$24.0M purchase price less $9.0M of debt." },
              { id: "exit-ev", label: "Exit EV", value: "$62.2M", note: "Reference only." },
              { id: "purchase-price", label: "Total Purchase Price", value: "$24.0M", note: "Reference only." }
            ]
          },
          {
            type: "text",
            content: "Reality check: the equity check is bigger than the slide says. That split prices only the purchase; real deals also fund transaction fees, financing fees, and minimum operating cash, and none of those finance themselves. The table rebuilds TrueNorth as a proper sources and uses."
          },
          {
            type: "metricTable",
            headers: ["Uses", "$M", "Sources", "$M"],
            rows: [
              ["Purchase enterprise value", "24.0", "Senior debt (3.0x)", "9.0"],
              ["Transaction fees (legal, QoE, advisory, ~2.5%)", "0.6", "Sponsor equity", "16.1"],
              ["Financing fees (~2% of debt)", "0.2", "", ""],
              ["Minimum cash at close", "0.3", "", ""],
              ["Total uses", "25.1", "Total sources", "25.1"]
            ]
          },
          {
            type: "text",
            content: "The same $57.2M exit equity now sits on a $16.1M check, not $15.0M, so MOIC is $57.2M / $16.1M = 3.6x, not 3.8x. Fees and minimum cash cost about a quarter of a turn before the deal starts, which is why disciplined buyers model sources and uses on day one and push every fee line. Two other lines often appear: rollover equity (the seller reinvesting alongside, cutting the sponsor check but diluting the upside) and working capital true-ups at close."
          },
          {
            type: "exercise",
            id: "ex-4b-bear",
            q: "Rerun the TrueNorth deal as the bear case: growth stalls at zero and the exit market pays only 7x, one turn below entry. Same $9.0M of debt, same $1M per year of paydown (the cash check shows it is still fundable). What is the MOIC, and what does the comparison to the 3.8x bull case teach you about where the risk actually lives?",
            inputMode: "qualitative",
            answer: "Year 4 EBITDA stays $3.0M (no growth). Exit EV = 7 x $3.0M = $21.0M. Remaining debt = $9.0M - ($1M x 4) = $5.0M. Exit equity = $21.0M - $5.0M = $16.0M. MOIC = $16.0M / $15.0M = 1.1x on the stylized check (1.0x on the real $16.1M check from the sources and uses). Four years of work and a roughly 2% IRR: one turn of multiple compression cost $3.0M and ate most of the $4.0M that debt paydown earned. Note that the paydown is capped by cash: with $3.0M of EBITDA, about $1.4M is left after interest, taxes, and capex, so a model that retires $2M a year here is spending money the business does not make. The spread between 3.8x and 1.1x is almost entirely growth and multiple, which is why underwriting focuses on how durable the growth is and who the exit buyer is, not on the paydown."
          },
          {
            type: "text",
            content: "The three levers, summarized: EBITDA growth (operator value), multiple expansion (story + market), debt paydown (cash flow doing the work). All three compound together. A deal where you only get one lever working is a single ... not a home run."
          },
          {
            type: "text",
            content: "Your turn. Vitality Pet Wellness is a vet rollup with strong unit economics, $2.15M of adjusted EBITDA, and demographic tailwinds. Use the metrics below to model the LBO and compute your own MOIC."
          },
          {
            type: "companyData",
            companyId: "vitality-vet",
            view: "metrics"
          },
          {
            type: "exercise",
            id: "ex-4b-vitality",
            q: "You acquire Vitality Pet Wellness at 7x adjusted EBITDA with 3.0x of debt and the rest in equity. Over a 4-year hold, EBITDA grows at 20% annually and you pay down $1.0M of debt per year. At exit, the market pays 9x for a larger vet platform. Walk through: (1) Entry EV and the equity check, (2) Year 4 EBITDA, (3) Exit EV, (4) Exit Equity Value, (5) MOIC. Then say which of the three value-creation levers contributed the most, and whether the business can actually fund the paydown.",
            inputMode: "qualitative",
            answer: "(1) Entry EV = 7 × $2.15M = $15.05M. Debt = 3.0 × $2.15M = $6.45M (43% of the price). Equity check = $15.05M − $6.45M = $8.60M. (2) Year 4 EBITDA = $2.15M × 1.2⁴ = $4.46M. (3) Exit EV = 9 × $4.46M = $40.1M. (4) Remaining debt = $6.45M − ($1.0M × 4) = $2.45M. Exit Equity = $40.1M − $2.45M = $37.7M. (5) MOIC = $37.7M / $8.60M ≈ 4.4x. Driver decomposition of the $29.1M gain: EBITDA growth $16.2M ($2.31M × 7x), multiple expansion $8.9M (2 turns × $4.46M), debt paydown $4.0M. EBITDA growth is the biggest contributor here, which is healthy ... it's the lever you actually control. Can it fund $1.0M a year? Barely. Year 1 EBITDA of $2.58M less $0.58M interest (9%), ~$0.38M taxes (25%), ~$0.48M capex, and ~$0.1M working capital leaves about $1.0M. That is why 60% debt (4.2x) would not work at this size. Two caveats: 20% growth is today's blended rate including acquired clinics, so holding it without new capital is aggressive (mid-teens is a saner underwrite), and $8.4M revenue is below the $10M threshold many funds require, so your exit buyer pool may be narrower than implied. Pressure-test the 9x against the actual buyer universe."
          },
          {
            type: "notes",
            id: "notes-4b"
          }
        ]
      },
      {
        id: "s4c",
        title: "4B. Margin Drivers",
        summary: "What makes margins expand or shrink, and what 200 bps is worth at exit.",
        objectives: [
          "Analyze Coastal's margin compression problem",
          "Contrast with BrightSmile's labor leverage model",
          "Calculate enterprise value impact of 200bps margin improvement",
        ],
        skillTags: ["Margins", "Pricing Power", "Coastal Foods", "BrightSmile"],
        timeEstimate: 10,
        suggestedQuestions: [
          "What's the difference between revenue-driven and cost-driven margin expansion?",
          "Which margin driver is most durable post-acquisition?",
        ],
        blocks: [
          {
            type: "text",
            content: "Margins reveal the economic engine of a business. Gross margin shows pricing power and direct cost efficiency. EBITDA margin shows how well the business converts revenue into operating earnings after overhead. In PE, understanding what drives margins, and whether they can expand, is central to the value creation thesis."
          },
          {
            type: "text",
            content: "Why it matters: A 200 bps margin improvement on a $50M revenue business creates $1M of incremental EBITDA. At a 6x multiple, that is $6M of enterprise value from operational improvement alone."
          },
          {
            type: "text",
            content: "How to analyze: Compare margins year-over-year (expanding, stable, or compressing?). Benchmark against industry peers. Decompose the income statement: is COGS or SGA growing faster than revenue? Identify fixed vs. variable cost components."
          },
          {
            type: "text",
            content: "Red flags: Gross margin declining while revenue grows (cost pass-through problem). SGA growing faster than revenue (losing operating leverage). Margins that depend on one-time factors rather than structural advantage."
          },
          {
            type: "companyData",
            companyId: "coastal-foods",
            view: "income"
          },
          {
            type: "text",
            content: "Coastal's gross profit was flat at $9.2M both years despite $2.4M in revenue growth. ALL the revenue growth was eaten by COGS increases. This is margin compression from input costs (transportation, product) not being passed through to customers. Net income dropped 78%."
          },
          {
            type: "companyData",
            companyId: "bright-dental",
            view: "income"
          },
          {
            type: "text",
            content: "BrightSmile shows the opposite dynamic: 55% gross margins with labor leverage. Dentists are expensive but each one generates high revenue per hour. As the practice group scales, corporate overhead (SGA) gets spread across more revenue. The path to margin expansion is adding locations, not cutting costs."
          },
          {
            type: "exercise",
            id: "ex-4c-1",
            q: "Coastal's gross margin compressed from 20.1% in 2024 to 19.1% in 2025 (gross profit flat at $9.2M while revenue grew 5.2%). Input costs are running ahead of customer pricing. Start from the $3.0M QoE-adjusted EBITDA you built in 3E, not the CIM's $3.9M. If you could recover 200 bps of gross margin through repricing and procurement, what is the EBITDA and enterprise value impact at a 5x multiple?",
            inputMode: "qualitative",
            answer: "200 bps recovery on $48.2M revenue = $48.2M × 0.02 = $964K incremental gross profit. If SGA stays flat, that flows straight to EBITDA: $3.0M + $0.96M = $3.96M. At a 5x multiple, EV goes from $15.0M to $19.8M, a $4.8M value creation from margin recovery alone. The uplift is the same whichever base you use, but the CIM's $3.9M would have you paying $19.5M on day one, nearly the value you have yet to create. Worth noting: the first ~100 bps just restores Coastal to its 2024 baseline of 20.1%; the next 100 bps is genuine improvement. So 200 bps is realistic but takes execution, not a freebie. This is the classic PE playbook for distribution businesses: fix the pricing, optimize procurement, and let the margin improvement compound through the multiple."
          },
          {
            type: "notes",
            id: "notes-4c"
          }
        ]
      },
      {
        id: "s4d",
        title: "4C. Cash Conversion",
        summary: "Why the same EBITDA can produce very different amounts of cash.",
        objectives: [
          "Calculate FCF and cash conversion for Meridian, TrueNorth, and Apex",
          "Understand why high EBITDA can produce low cash",
          "Explain Apex's 20% conversion gap to an investment committee",
        ],
        skillTags: ["Cash Conversion", "FCF", "Meridian", "TrueNorth SaaS", "Apex"],
        timeEstimate: 10,
        suggestedQuestions: [
          "Why can a profitable company still run out of cash?",
          "How does cash conversion differ between asset-light and asset-heavy businesses?",
        ],
        blocks: [
          {
            type: "text",
            content: "Cash conversion measures how much of EBITDA actually turns into free cash flow. A business can have strong EBITDA but poor cash conversion if working capital is growing, capex is heavy, or non-cash accruals inflate earnings. In PE, cash is what pays down debt, funds acquisitions, and generates returns."
          },
          {
            type: "text",
            content: "Why it matters: A business with $5M EBITDA and 80% cash conversion generates $4M in real cash. A business with $5M EBITDA and 20% cash conversion generates only $1M. Both have the same EBITDA, but the first is worth far more to a leveraged buyer."
          },
          {
            type: "text",
            content: "How to calculate: Free Cash Flow = Net Income + D&A (Depreciation & Amortization, the non-cash expenses you stripped out for EBITDA) + Working Capital Change + CapEx, where the last two enter as negatives when they consume cash (as they usually do). Cash conversion = FCF / adjusted EBITDA, because adjusted is the number you pay for. Rule of thumb: above 70% is strong, 50-70% acceptable, below 50% weak."
          },
          {
            type: "text",
            content: "Red flags: CapEx consistently exceeds D&A (meaning maintenance capex is understated). Working capital consuming cash every year (growing AR or inventory). EBITDA growing but FCF flat or declining."
          },
          {
            type: "companyData",
            companyId: "meridian-fulfillment",
            view: "metrics"
          },
          {
            type: "text",
            content: "Meridian: FCF = $2.1M + $1.3M + (-$0.5M) + (-$2.2M) = $0.7M. Cash conversion = $0.7M / $4.65M adjusted EBITDA = 15%. The $2.2M capex (warehouse automation) and working capital drain are consuming nearly all the operating cash. Net income was flat despite 12% revenue growth."
          },
          {
            type: "companyData",
            companyId: "truenorth-saas",
            view: "metrics"
          },
          {
            type: "text",
            content: "TrueNorth: FCF = $1.7M + $0.8M + (-$0.6M) + (-$0.4M) = $1.5M. Cash conversion = $1.5M / $3.0M adjusted EBITDA = 50%. SaaS businesses often convert cash well because capex is minimal and prepaid annual contracts can make working capital a source of cash. TrueNorth is held back by working capital absorption ($0.6M) as receivables grow with new bookings, a sign not all of its contracts are prepaid annually. Acceptable rather than strong, and the asset-light model is part of why SaaS commands premium multiples."
          },
          {
            type: "text",
            content: "Now look at the third profile: Apex Last-Mile Logistics. Asset-heavy, capital-intensive, debt-laden. Same EBITDA exercise, very different cash story."
          },
          {
            type: "companyData",
            companyId: "apex-logistics",
            view: "metrics"
          },
          {
            type: "exercise",
            id: "ex-4d-1",
            q: "Apex Logistics has $4.55M adjusted EBITDA but only $0.9M in free cash flow (20% conversion). If you were presenting this deal to an investment committee, how would you explain the gap and what would need to change for the deal to work?",
            inputMode: "qualitative",
            answer: "Walk the bridge on Apex's numbers: Net Income $0.6M + D&A $2.0M + ΔWC $0.8M - CapEx $2.5M = $0.9M FCF. From the top down, the same $0.9M is $4.55M adjusted EBITDA, less $0.55M of add-backs (cash that really was spent this year), less $1.4M of interest, less $2.5M of capex, plus $0.8M released from working capital. Apex is a pass-through, so entity-level taxes are zero and explain none of the gap. Two drivers matter: (1) interest, which eats ~35% of the $4.0M reported EBITDA; (2) capex of $2.5M, which more than absorbs the D&A add-back. Trucks wear out, so most of it is maintenance, not growth. The $0.8M working capital release is a one-time help, not a run rate, and the $4.0M includes $0.7M of other income that a QoE would strip. Below the FCF line, $1.2M of principal and $0.3M of distributions turn $0.9M into a $0.6M cash shortfall. To make the deal work: (a) separate maintenance capex (assume ~$1.5M to keep the fleet running) from growth capex so the IC sees true sustainable FCF; (b) explore truck leasing to convert capex into operating cost and free up the balance sheet; (c) restructure the debt at a lower rate to recover the interest wedge; or (d) accept this is a growth equity play where you reinvest every dollar of FCF into fleet expansion and bet on revenue scaling to fix the economics."
          },
          {
            type: "notes",
            id: "notes-4d"
          }
        ]
      },
      {
        id: "s4e",
        title: "4D. Customer Concentration",
        summary: "When one customer is too much of the business, and how to structure around it.",
        objectives: [
          "Learn the 20%/35% concentration thresholds",
          "Compare concentration risk across three companies",
          "Design deal protections for each risk level",
        ],
        skillTags: ["Concentration", "Risk", "Coastal Foods", "Apex", "TrueNorth"],
        timeEstimate: 10,
        suggestedQuestions: [
          "At what threshold does customer concentration become a deal-breaker?",
          "How does concentration affect valuation multiples?",
        ],
        blocks: [
          {
            type: "text",
            content: "Customer concentration measures how much revenue is dependent on a small number of customers. It is one of the most common deal-killers in LMM PE. The rule of thumb: any single customer above 20% of revenue is a red flag. 35% or more is often a deal-breaker. But the real assessment depends on contract terms, switching costs, and replacement speed."
          },
          {
            type: "text",
            content: "Why it matters: If your largest customer leaves, can the business survive? In a leveraged deal, debt payments do not decrease when revenue does. Customer concentration risk is amplified by leverage."
          },
          {
            type: "text",
            content: "Run the same five-step check on every deal. The percentage is just the first step. The other four tell you whether the percentage is actually a problem."
          },
          {
            type: "metricTable",
            headers: ["Step", "What to Check", "What to Look For"],
            rows: [
              ["1. Magnitude", "Top customer % of revenue", "Under 20% mostly fine. 20-35% red flag. 35% or more often deal-breaker."],
              ["2. Contract terms", "Length, renewal mechanics, exclusivity", "Multi-year with auto-renew is sticky. At-will or short-term is exposed."],
              ["3. Switching costs", "What does the customer have to do to leave?", "Re-certification, deep integration, retraining, regulatory approval all reduce risk."],
              ["4. Replaceability", "How fast could the lost revenue be backfilled?", "Strong pipeline + growth makes loss survivable. Thin pipeline makes it catastrophic."],
              ["5. Stress test", "EBITDA if the top customer leaves and fixed costs stay", "If the business cannot cover debt service in that scenario, structure protection or pass."]
            ]
          },
          {
            type: "text",
            content: "Red flags: Any customer above 20% with short-term contracts. Customer concentration increasing over time. The concentrated customer is also the most price-sensitive. Revenue from the top customer is growing faster than the rest (deepening dependence)."
          },
          {
            type: "companyData",
            companyId: "coastal-foods",
            view: "metrics"
          },
          {
            type: "text",
            content: "Coastal at 22% concentration: moderate risk. Food distribution contracts tend to be short-cycle, so this customer could leave relatively quickly. At a 19.1% gross margin, losing 22% of revenue takes out about $2.0M of gross profit, two-thirds of the $3.0M QoE-adjusted EBITDA."
          },
          {
            type: "companyData",
            companyId: "apex-logistics",
            view: "metrics"
          },
          {
            type: "text",
            content: "Apex at 35% concentration: high risk. One major e-commerce retailer represents over a third of revenue. Combined with declining revenue (-8.6%) and high fixed costs (fleet, facilities), losing this customer would be catastrophic: about $3.6M of gross profit against $4.55M of adjusted EBITDA, leaving less than the $1.4M interest bill."
          },
          {
            type: "exercise",
            id: "ex-4e-1",
            q: "Compare customer concentration at Coastal (22%), Apex (35%), and TrueNorth (8%). For each, explain the severity of the risk and what deal protections you would negotiate.",
            inputMode: "qualitative",
            answer: "TrueNorth (8%): Low risk. No single customer dependency. SaaS contracts have 12-month terms and high switching costs. No special deal protections needed beyond standard customer consent provisions. Coastal (22%): Moderate risk. Food distribution contracts are short-cycle, so the customer could leave within months. Deal protections: earnout tied to top customer retention for 12-18 months, require seller to maintain the relationship during transition, verify contract terms and renewal history. Apex (35%): High risk, near deal-breaker. One customer leaving would destroy EBITDA given the fixed cost base. Deal protections: significant escrow holdback (15-20% of purchase price) that releases over 24 months tied to customer revenue maintenance, require personal introduction to customer decision-makers, obtain a letter of intent or comfort letter from the customer, and structure a heavy earnout component."
          },
          {
            type: "notes",
            id: "notes-4e"
          }
        ]
      },
      {
        id: "s4f",
        title: "4E. Key-Person Risk",
        summary: "What happens when the founder leaves, and the five deal terms that manage it.",
        objectives: [
          "Assess founder dependency in Summit and Precision",
          "Design a 3-year founder transition plan",
          "Structure deal terms to align founder incentives",
        ],
        skillTags: ["Key-Person Risk", "Transition", "Summit HVAC", "Precision CNC"],
        timeEstimate: 10,
        suggestedQuestions: [
          "How do you evaluate whether a business can survive its founder leaving?",
          "What are the most common mitigations for key-person risk?",
        ],
        blocks: [
          {
            type: "text",
            content: "Key-person risk exists when a business's value, customer relationships, or technical capabilities depend on one or two individuals, usually the founder. In LMM PE, almost every founder-led business has key-person risk. The question is not whether it exists, but how severe it is and how quickly it can be mitigated."
          },
          {
            type: "text",
            content: "Why it matters: PE firms buy businesses, not people. If the founder leaves and the business collapses, the investment is destroyed. Key-person risk directly affects deal structure: transition periods, earnouts, and non-competes are all designed to manage this risk."
          },
          {
            type: "text",
            content: "How to assess: Who holds the customer relationships? Who makes the technical or operational decisions that are hard to replicate? How deep is the management team below the founder? Could the business operate for 6 months if the founder disappeared?"
          },
          {
            type: "text",
            content: "Red flags: Founder is the sole relationship holder for top customers. No documented processes or systems. Second-in-command does not exist or is weak. Founder handles sales, operations, AND finance personally."
          },
          {
            type: "companyData",
            companyId: "summit-hvac",
            view: "metrics"
          },
          {
            type: "text",
            content: "Summit: The founder IS the business. Owner comp is $2.4M (salary + perks), signaling deep involvement. Customer relationships, vendor negotiations, and strategic decisions all flow through one person. The 15.7% growth may be driven by the founder's personal network. Key question: can a $250K GM replicate what this founder does?"
          },
          {
            type: "companyData",
            companyId: "precision-manufacturing",
            view: "metrics"
          },
          {
            type: "text",
            content: "Precision: The owner is the sole technical expert. CNC machining for aerospace and medical devices requires deep expertise, and the owner personally handles estimating and quality control. The ISO certifications are tied to processes the owner built. Losing the owner means losing the technical moat."
          },
          {
            type: "text",
            content: "How to address it: a buyer has five primary instruments to manage key-person risk in deal structure. Each one addresses a specific piece of the problem. The mix you choose depends on the risk profile, the founder's leverage in negotiation, and how seller-friendly the market is."
          },
          {
            type: "metricTable",
            headers: ["Instrument", "What it does", "Tied to"],
            rows: [
              ["Closing payment", "Cash paid at close. Larger share = founder gets paid quickly and loses leverage post-close.", "Deal certainty, founder's leverage in negotiation."],
              ["Earnout", "Portion of purchase price paid over time, contingent on agreed milestones.", "Revenue retention, GM onboarding, top-customer retention, EBITDA targets."],
              ["Non-compete", "Prevents founder from starting or joining a competing business.", "Geography (state, region), industry vertical, duration (typically multi-year)."],
              ["Consulting agreement", "Paid advisory role post-close, often part-time.", "GM remaining in seat, transition staying on track, founder's continued availability."],
              ["Transition period", "How long the founder stays operationally involved before stepping back.", "Phasing of customer / vendor / employee relationship transfer."]
            ]
          },
          {
            type: "text",
            content: "The principle behind all of them: every dollar the founder receives after closing should depend on the business operating well without them. Specific percentages, durations, and dollar amounts vary by deal. What matters is matching the instrument to the risk it is supposed to address."
          },
          {
            type: "exercise",
            id: "ex-4f-1",
            q: "You are acquiring Summit HVAC. The founder wants to retire in 2-3 years. Design a transition plan that protects the investment. What milestones would you set, and how would you structure the deal to align incentives?",
            inputMode: "qualitative",
            answer: "There is no single right answer here. The rubric is whether each part of the plan actually addresses a risk identified in 4E. One workable structure: Transition phasing tied to the risk surfaces. Year 1, the founder stays full-time and personally introduces a hired GM to every key customer, vendor, and employee. Year 2, the GM owns day-to-day operations and the founder shifts to advisory, retaining only the top customer relationships. Year 3, the founder exits fully. The phasing forces relationship transfer to happen on a clock the buyer controls. Deal structure that aligns the founder's payout with successful transition, not with closing day. Applying the five instruments: (a) split purchase price between a closing payment and a multi-year earnout sized large enough that the founder feels real consequences if the transition stalls; (b) tie earnout payments to milestones the buyer cares about, such as revenue retention, GM onboarding completion, and top-customer retention; (c) non-compete covering the same geography and industry, with duration long enough that the founder cannot start a competitor before the transition is complete; (d) optionally, a paid consulting agreement post-close, contingent on the GM remaining and the transition staying on track. The principle: make it financially irrational for the founder to undermine the transition. Every dollar still on the table after closing should depend on the business operating well without them. Specific percentages, durations, and dollar amounts depend on the deal's risk profile, the founder's leverage, and how seller-friendly the market is."
          },
          {
            type: "notes",
            id: "notes-4f"
          }
        ]
      },
      {
        id: "s4-qual",
        title: "4F. Qualitative Due Diligence",
        summary: "Five qualitative checks that explain why similar financials earn different multiples.",
        objectives: [
          "Apply the 5-dimension qualitative framework: moats, process maturity, growth quality, scalability, customer transferability",
          "Walk through Summit on each dimension as a worked example",
          "Apply the framework to TrueNorth and identify what carries the premium multiple",
        ],
        skillTags: ["Qualitative DD", "Moats", "Process Maturity", "Scalability", "Summit HVAC", "TrueNorth SaaS"],
        timeEstimate: 12,
        suggestedQuestions: [
          "What separates a 5x business from an 8x business when the financials look similar?",
          "How do you assess whether a business will scale from $30M to $100M without breaking?",
        ],
        blocks: [
          {
            type: "text",
            content: "Two companies with identical EBITDA can trade at very different multiples. The numbers tell you what the business produces today. The qualitative side tells you whether it will keep producing it, scale it, or break trying. PE pays a premium for businesses where the qualitative answers are strong, even when the quant looks unremarkable."
          },
          {
            type: "text",
            content: "Why it matters: The valuation multiple is largely a qualitative judgment dressed up as a number. If you cannot defend the qualitative case, you cannot defend the multiple. And if you cannot defend the multiple, you either overpay at entry or get squeezed at exit when the next buyer asks the same questions."
          },
          {
            type: "text",
            content: "Run the same five-dimension check on every deal. Score each one weak, mixed, or strong, then ask which ones could be improved during the hold and which are structural."
          },
          {
            type: "metricTable",
            headers: ["Dimension", "What to Check", "Strong Looks Like"],
            rows: [
              ["1. Moat / barriers to entry", "What stops a competitor from showing up next year and undercutting price?", "Certifications, regulatory licenses, switching costs, network effects, brand, geographic density."],
              ["2. Process maturity", "Could a new operator step in and run the business from documentation alone?", "Documented SOPs, software-driven workflows, training programs, reproducible playbooks."],
              ["3. Growth quality", "Where did the last three years of growth actually come from?", "Organic, repeatable drivers (new logos, expanded wallet share). Less ideal: one-time tailwinds, acquired revenue, founder hustle."],
              ["4. Scalability", "Can this model 3-5x without rebuilding it from scratch?", "Multi-location proof points, software leverage, replicable hiring, infrastructure that supports the next stage."],
              ["5. Customer relationship transferability", "If the founder leaves, do the customers stay?", "Institutional contracts, multi-stakeholder relationships, switching costs on the customer side."]
            ]
          },
          {
            type: "text",
            content: "Red flags: Margins held up only by the founder's personal hustle. Growth driven by one mega-customer ramping. 'We have a process' that actually lives in someone's head. Single location with no proof the model travels. Customers say 'I work with [founder name]' rather than 'I work with [company name]'."
          },
          {
            type: "text",
            content: "Worked example: Summit Mechanical Services. Walk through each dimension and notice where Summit is strong, mixed, or weak."
          },
          {
            type: "companyData",
            companyId: "summit-hvac",
            view: "metrics"
          },
          {
            type: "text",
            content: "Dimension 1 (Moat): Mixed-to-weak. Commercial HVAC is competitive at the local level. The moats are reputation, relationships, and the cost and disruption of switching installed equipment. Real but modest. Dimension 2 (Process maturity): Likely weak. A founder-led 127-person services business with $2.4M in owner comp signals decisions that route through one person. Dispatch, estimating, and customer escalations probably are not documented. Dimension 3 (Growth quality): Mixed. 15.7% growth is real, but on a $32.5M regional services base it is likely a mix of new contracts the founder personally won and service-contract expansion. DD needs to confirm how much is recurring expansion versus a few large project wins. Dimension 4 (Scalability): Mixed. Three branches in the Southeast prove the model travels, but expanding to a new metro requires hiring a strong local GM and a year of investment. Not a software business that scales with a server. Dimension 5 (Customer transferability): Weak. Commercial HVAC relationships in LMM tend to be personal. Customers call the owner. A new GM would have to rebuild trust over 12-18 months."
          },
          {
            type: "text",
            content: "Verdict on Summit: a solid services business with real but modest qualitative strength. A buyer should pay a fair multiple for a well-run founder-led HVAC business and resist any premium until the qualitative dimensions are actively improved post-close."
          },
          {
            type: "text",
            content: "Now your turn. Apply the same five-dimension framework to TrueNorth Analytics. Identify which dimensions carry the SaaS premium multiple, and which would still need work even though the financials look strong."
          },
          {
            type: "companyData",
            companyId: "truenorth-saas",
            view: "metrics"
          },
          {
            type: "exercise",
            id: "ex-4-qual",
            q: "Walk through TrueNorth on all five qualitative dimensions. For each, mark it strong, mixed, or weak and explain in one sentence why. Then state which dimensions carry the SaaS premium multiple and which would be the most important post-close investments.",
            inputMode: "qualitative",
            answer: "Dimension 1 (Moat): Strong. Compliance software has high switching costs (audit cycles, integration with audit firms, internal training) and the SOC 2 / ISO 27001 / HIPAA tooling is hard to replicate quickly. Dimension 2 (Process maturity): Mixed-to-strong for a 5-year-old startup. Software bakes process into the product itself, but a 68-person company at $14.2M revenue with two co-founder leaders likely still has key decisions concentrated at the top. Dimension 3 (Growth quality): Strong. 27.9% growth on a 92% recurring revenue base is the gold standard for repeatable growth. Same playbook, more reps, rather than one-time tailwinds. Dimension 4 (Scalability): Strong structurally (cloud infrastructure, low marginal cost per customer) but operationally constrained because the company is spending heavily on sales and marketing to acquire each new customer. Dimension 5 (Customer transferability): Strong. 8% concentration, multi-stakeholder buying (security + compliance + finance), and the product lives in the customer's compliance workflow, not in a founder's address book. Dimensions carrying the premium: 1, 3, and 5. Multiple expansion thesis: improve sales-and-marketing efficiency to fix dimension 4 operationally, and build a real management layer below the co-founders to improve dimension 2. Both are achievable in a 3-4 year hold."
          },
          {
            type: "notes",
            id: "notes-4-qual"
          }
        ]
      },
      {
        id: "s4g",
        title: "4G. Valuation Multiples",
        summary: "Rule-of-thumb multiples by sector and what moves a company up or down the range.",
        objectives: [
          "Know typical LMM multiples by sector",
          "Understand what drives multiples up or down",
          "Argue a valuation range for Summit against a broker's claim",
        ],
        skillTags: ["Valuation", "Multiples", "EV/EBITDA", "Summit HVAC", "TrueNorth"],
        timeEstimate: 12,
        suggestedQuestions: [
          "Why do similar companies trade at different multiples?",
          "What drives the difference between 4x and 8x EBITDA?",
        ],
        blocks: [
          {
            type: "text",
            content: "In LMM PE, businesses are valued as a multiple of adjusted EBITDA. The multiple reflects the market's assessment of risk and growth potential. Higher multiples go to businesses with recurring revenue, strong growth, defensible moats, and low risk. Lower multiples reflect cyclicality, customer concentration, or thin margins."
          },
          {
            type: "text",
            content: "Why it matters: The difference between a 5x and 8x multiple on $5M EBITDA is $15M in enterprise value. Understanding what drives multiples helps you know what you are paying for, and what you need to improve to achieve multiple expansion at exit."
          },
          {
            type: "text",
            content: "Typical LMM multiples by sector (rules of thumb, not quotes; they move with rates and deal supply). SaaS/software: 8-12x EBITDA for modest growers, and high-growth SaaS is priced off ARR (4-6x), which often implies a far higher EBITDA multiple. Healthcare services (dental, vet): 4-6x for a single practice, 6-8x for a sub-scale group, 10-12x at platform scale. Business services (HVAC, staffing): 5-7x. Manufacturing: 4-7x. Distribution/logistics: 5-8x. Construction: 4-6x."
          },
          {
            type: "text",
            content: "Multiple expansion drivers: Growing recurring revenue percentage. Improving margins. Reducing customer concentration. Building a management team (reducing key-person risk). Scaling to platform size in roll-up sectors."
          },
          {
            type: "text",
            content: "Sector-specific quick check: Rule of 40 (SaaS only). For software businesses, a fast triage heuristic is revenue growth percentage + EBITDA margin percentage. Above 40 signals a healthy combination of growth and profitability and supports premium SaaS multiples (8-12x). Below 40 means the business is either growing too slowly or burning too much cash to justify the multiple. It is a check, not a valuation method, and only applies to SaaS where growth and margin trade off cleanly."
          },
          {
            type: "companyData",
            companyId: "truenorth-saas",
            view: "metrics"
          },
          {
            type: "text",
            content: "TrueNorth at 8-12x EBITDA: Premium multiple justified by 92% recurring revenue, 78% gross margins, 28% growth, 8% customer concentration, and low capex. Rule of 40 score (growth + EBITDA margin) = 46, above the 40 threshold. The 4A model enters at 8x, the bottom of the range, because it assumes a negotiated deal."
          },
          {
            type: "companyData",
            companyId: "summit-hvac",
            view: "metrics"
          },
          {
            type: "text",
            content: "Summit HVAC at 5-7x EBITDA: Mid-range for services. Strengths: 16.9% adjusted margin, 15.7% growth, low concentration. Weaknesses: only 35% recurring, key-person risk. At 6x and $5.5M adjusted EBITDA, EV = $33M."
          },
          {
            type: "companyData",
            companyId: "meridian-fulfillment",
            view: "metrics"
          },
          {
            type: "text",
            content: "Meridian 3PL at 6-8x EBITDA: Middle of the 3PL range. 12% growth and automation investments support the higher end. 40% contracted revenue and 18% concentration push toward the lower end. At 7x and $4.65M, EV = $32.6M."
          },
          {
            type: "exercise",
            id: "ex-4g-1",
            q: "You are bidding on Summit HVAC. The seller's broker claims it deserves an 8x multiple because of strong growth. You think 5.5-6.5x is appropriate. Make the case for your range and identify what would need to change for 8x to be justified.",
            inputMode: "qualitative",
            answer: "Case for 5.5-6.5x: (1) Only 35% recurring revenue, well below the 60%+ threshold that commands premium HVAC multiples. (2) Significant key-person risk with the founder, which a buyer must invest time and money to mitigate. (3) HVAC services are competitive with low barriers to entry at the local level. (4) Customer relationships may not transfer cleanly. At 6x and $5.5M EBITDA, EV = $33M, which is fair for a well-run but founder-dependent HVAC business. What would justify 8x: (a) Recurring revenue above 60% through expanded service contracts. (b) A proven second-in-command who has demonstrated they can run the business independently. (c) 3+ years of consistent 15%+ organic growth. (d) Documented, replicable processes that reduce reliance on any individual. (e) Multiple location expansion showing the model scales. In other words, 8x is achievable post-acquisition as a value creation target, not what you pay at entry."
          },
          {
            type: "notes",
            id: "notes-4g"
          }
        ]
      },
      {
        id: "s4-rtn",
        title: "4H. Return Analysis",
        summary: "Measure a deal with MOIC, IRR, and cash-on-cash, then find which lever drove it.",
        objectives: [
          "Calculate MOIC, IRR, and cash-on-cash for a PE deal",
          "Understand how hold period transforms identical MOIC into very different IRRs",
          "Decompose returns into the three PE value creation levers and judge which actually drove the result",
        ],
        skillTags: ["MOIC", "IRR", "Cash-on-Cash", "Returns", "TrueNorth SaaS"],
        timeEstimate: 15,
        suggestedQuestions: [
          "Why isn't MOIC enough to evaluate a deal? Why does IRR matter?",
          "How does hold period change which deals look attractive?",
        ],
        blocks: [
          {
            type: "text",
            content: "PE deals are ultimately judged on return to limited partners. The three numbers that matter: how much cash you got back (MOIC), how fast you got it back (IRR), and how much actually came out as cash distributions versus paper value at exit (cash-on-cash). Each metric answers a different question, and using only one of them is how investors talk themselves into bad deals."
          },
          {
            type: "text",
            content: "Why it matters: A 3x MOIC sounds great until you realize it took 8 years (~15% IRR, barely beating the public market). A 25% IRR sounds great until you realize the deal returned 1.4x in 18 months on small absolute dollars. Sophisticated LPs ask for both, plus the cash distribution profile, before they evaluate a manager's track record."
          },
          {
            type: "metricTable",
            headers: ["Metric", "Formula", "What it measures", "Rule of Thumb"],
            rows: [
              ["MOIC (Multiple on Invested Capital)", "Total cash returned to equity / Total cash invested as equity", "Absolute size of the return. 'How many times my money did I get back?'", "2.5-3.0x typical, 4x+ exceptional"],
              ["IRR (Internal Rate of Return)", "Annualized rate that discounts all cash flows back to zero", "Time-weighted return. 'How fast did the money compound?'", "20-25% typical, 30%+ exceptional"],
              ["Cash-on-Cash", "Cumulative cash distributions / Initial equity invested", "Actual cash in pocket. Excludes unrealized exit value still inside the deal.", "Important for measuring dividend recaps and partial exits during the hold"]
            ]
          },
          {
            type: "text",
            content: "The hold-period trap. A 3x MOIC is the same number whether the deal closes in 3 years or 7 years. The IRR is wildly different. 3x in 3 years compounds at ~44% IRR (exceptional). 3x in 5 years = ~25% IRR (target band). 3x in 7 years = ~17% IRR (weak for the risk and illiquidity). LPs care about IRR because they need to compare across managers, asset classes, and time horizons. A GP that produces 3x in 4 years beats a GP that produces 4x in 8 years on IRR (~32% vs ~19%)."
          },
          {
            type: "text",
            content: "Decomposing returns. Every dollar of equity gain in an LBO comes from one of three levers: (1) EBITDA growth (operating improvement), (2) multiple expansion (the market or the business is worth more per dollar of EBITDA at exit), or (3) debt paydown (the loan that funded the deal is smaller, so more of the EV belongs to equity). Knowing which lever drove the return matters more than the headline number. A 3x driven by EBITDA growth is repeatable; a 3x driven by multiple expansion is a market call you may not be able to make twice."
          },
          {
            type: "text",
            content: "Red flags in return analysis: Headline MOIC reported without IRR (the GP is hiding a long hold). IRR reported without MOIC (the GP is hiding small absolute dollars). Returns dependent entirely on multiple expansion (low operating improvement = bet on the market). Cash-on-cash trailing far behind paper MOIC at the 3-year mark (the GP cannot get money out)."
          },
          {
            type: "text",
            content: "Worked example: walk back through the TrueNorth LBO from 4A. Entry: $24.0M EV, $9.0M debt, $15.0M equity. EBITDA grows from $3.0M to $6.22M over 4 years (20% per year). Exit at 10x: $62.2M EV, $5.0M debt remaining, $57.2M to equity."
          },
          {
            type: "companyData",
            companyId: "truenorth-saas",
            view: "metrics"
          },
          {
            type: "text",
            content: "MOIC: $57.2M / $15.0M = 3.8x. Above the typical 2.5-3.0x band, close to the 4x exceptional line. IRR: 3.8x over 4 years compounds at (57.2/15.0)^(1/4) - 1 = ~40% per year, well above the 20-25% target. Cash-on-cash: assuming no interim distributions and a single exit, cash-on-cash equals MOIC at exit = 3.8x. Decomposition of the $42.2M equity gain: EBITDA growth contribution = $3.22M growth x 8x entry multiple = $25.8M (~61% of the gain). Multiple expansion contribution = $6.22M EBITDA x (10x - 8x) = $12.4M (~29%). Debt paydown contribution = $4.0M directly to equity (~10%). This is the bull scenario for the LBO model. Most deals do not look like this. The base case (2.5-3.0x MOIC, 20-25% IRR over 5 years) is what underwriters actually plan for."
          },
          {
            type: "text",
            content: "Now your turn. Calculate the return profile for a more realistic base-case deal and decompose where the return actually came from."
          },
          {
            type: "exercise",
            id: "ex-4-rtn",
            q: "You acquire a business at $30M EV with $15M of debt and $15M of equity. Hold for 5 years. EBITDA grows from $5M to $7.5M (50% total, ~8.5% per year). You pay down $7M of debt during the hold. You exit at the same 6x multiple as entry (no multiple expansion). Calculate: (a) exit equity value, (b) MOIC, (c) approximate IRR, (d) decomposition: how much of the return came from EBITDA growth vs. multiple expansion vs. debt paydown, and what does that tell you about the deal?",
            inputMode: "qualitative",
            answer: "(a) Exit EV = $7.5M x 6 = $45M. Remaining debt = $15M - $7M = $8M. Exit equity = $45M - $8M = $37M. (b) MOIC = $37M / $15M = ~2.5x. Right at the bottom of the typical PE target band. (c) IRR: 2.5x over 5 years = (2.5)^(1/5) - 1 = ~20% annualized. Right at the lower bound of the 20-25% target. (d) Decomposing the $22M of equity gain: EBITDA growth contribution = $2.5M of growth x 6x multiple = $15M (~68% of the gain). Debt paydown contribution = $7M directly to equity (~32%). Multiple expansion contribution = $0 (held flat at 6x). What this tells you: the deal is a base case. Returns sit right at the target band, driven by operating improvement and debt paydown, with no help from the market. The thesis is honest because it does not depend on multiple expansion. If the buyer needed a 3x+ MOIC to clear their fund's hurdle, they would need either faster EBITDA growth, an exit at a higher multiple, or a shorter hold. The broader lesson: the same purchase price can produce a 2.5x or a 4x MOIC depending on which levers actually move during the hold. A thesis that requires multiple expansion to clear the hurdle is a thesis that depends on the market staying favorable at exit."
          },
          {
            type: "text",
            content: "The downside drill. Every model has a bear-case tab; the discipline is deciding in advance what breaks the deal, and what you would write in the post-mortem if it did. A broken-deal post-mortem asks three questions: which assumption failed, was it knowable in diligence, and did the structure (leverage, covenants, reserves) turn a bad year into a permanent loss."
          },
          {
            type: "exercise",
            id: "ex-4-rtn-bear",
            q: "Take the base-case deal you just modeled ($30M EV, $15M debt, $15M equity, $5M EBITDA at entry, 6x). Now run the bear case: EBITDA falls 20% to $4M by exit and the market pays 5x. You still managed to pay down $7M of debt. Compute exit equity and MOIC, then answer: what broke the deal, was it knowable, and what structural choice at entry would have changed the outcome?",
            inputMode: "qualitative",
            answer: "Exit EV = $4M x 5 = $20M. Remaining debt = $15M - $7M = $8M. Exit equity = $20M - $8M = $12M. MOIC = $12M / $15M = 0.8x. The equity LOSES 20% even though the business only declined 20% and debt was serviced throughout. Leverage is symmetric: the same 50/50 structure that amplified the base case to 2.5x amplifies a modest downturn into an impaired position, and the damage splits two ways: the EBITDA decline costs $6M ($1M x 6x) and one turn of multiple compression costs another $4M ($4M x 1x), more than the $7M of paydown can repair. Post-mortem answers: the failed assumptions are EBITDA durability and the exit multiple; both are knowable in diligence (customer concentration, cyclicality, and what the NEXT buyer will pay are day-one questions). Structurally, less leverage does not rescue this deal the way intuition suggests. At 40% leverage the check is bigger ($18M equity vs $12M debt), paydown of $7M leaves $5M of debt, exit equity = $20M - $5M = $15M, and MOIC = $15M / $18M = 0.8x, essentially unchanged, because a bigger check offsets the smaller debt claim. The real protection is entry price (pay less than 6x so multiple compression starts from a lower base) and covenant headroom plus a longer-hold option that preserves the ability to wait out the multiple rather than being forced to sell into the trough. The lesson: leverage cuts both ways, and in a bear case the durable defenses are what you paid and whether the structure lets you avoid selling at the bottom."
          },
          {
            type: "notes",
            id: "notes-4-rtn"
          }
        ]
      },
      {
        id: "s4h",
        title: "4I. Investment Thesis Structure",
        summary: "Build a specific, testable argument for why a deal will make money.",
        objectives: [
          "Learn the five components of a strong thesis",
          "Evaluate the BrightSmile roll-up thesis",
          "Write a 60-second investment thesis with bull/base/bear cases",
        ],
        skillTags: ["Thesis", "Value Creation", "BrightSmile", "Vitality Vet"],
        timeEstimate: 15,
        suggestedQuestions: [
          "What makes a compelling investment thesis vs a weak one?",
          "How do you structure the 'why now' section of a thesis?",
        ],
        blocks: [
          {
            type: "text",
            content: "An investment thesis is the argument for why a deal will generate attractive returns. It is not just 'this is a good business.' It is a specific, testable claim about what value creation levers exist, how they will be executed, and what must be true for the returns to materialize. Every thesis has a bull case, a base case, and a bear case."
          },
          {
            type: "text",
            content: "Why it matters: The thesis drives everything: valuation, deal structure, operating plan, and exit strategy. A weak thesis leads to overpaying, under-managing, or holding too long. A strong thesis provides guardrails throughout the hold period."
          },
          {
            type: "text",
            content: "Components of a strong thesis: (1) Why this business: what is the competitive moat or structural advantage? (2) Why now: what makes this the right entry point? (3) Value creation plan: 3-4 specific, measurable levers (organic growth, margin expansion, bolt-on acquisitions, working capital improvement). (4) Exit strategy: who is the likely buyer and at what multiple? (5) Key risks and mitigants: what could break the thesis and how do you protect against it?"
          },
          {
            type: "text",
            content: "Red flags in a thesis: No clear value creation plan beyond 'ride the wave.' Growth assumptions that exceed historical rates without a catalyst. Thesis depends entirely on multiple expansion with no operational improvement. Key risks are hand-waved rather than addressed with specific mitigants."
          },
          {
            type: "companyData",
            companyId: "bright-dental",
            view: "metrics"
          },
          {
            type: "text",
            content: "BrightSmile roll-up thesis: Buy at 6-8x EBITDA, acquire individual practices at 4-5x, integrate them to platform-level margins, and exit at 10-12x as a scaled dental platform. Value creation: multiple arbitrage + same-store growth + central overhead leverage. Risk: integration execution and dentist retention. The multiples are rules of thumb, so test them against real comps."
          },
          {
            type: "companyData",
            companyId: "vitality-vet",
            view: "metrics"
          },
          {
            type: "text",
            content: "Vitality uses the same roll-up playbook in veterinary. At 3 locations and $8.4M revenue, it is sub-scale but has proven unit economics: 62% gross margins, 65% recurring revenue (wellness plans), 22% growth. The thesis: invest $8-10M to acquire 4-5 clinics, reaching $18-20M revenue, then exit at 10-12x EBITDA if it reaches platform scale."
          },
          {
            type: "exercise",
            id: "ex-4h-1",
            q: "Write a 60-second investment thesis for BrightSmile Dental Partners. Structure it as: (1) Why this business, (2) Value creation plan with 3 specific levers, (3) Key risk and mitigant, (4) Target returns.",
            inputMode: "qualitative",
            answer: "Why this business: BrightSmile is a dental roll-up with 55% gross margins, 70% recurring patient revenue, and a non-clinical founder who is a pure operator. Dental is recession-resistant with predictable demand and fragmented ownership (ideal for consolidation). Value creation: (1) Acquire practices at 4-5x EBITDA over 3 years (about $10M of add-on capital), creating multiple arbitrage as the platform scales to 10-12x. (2) Drive same-store revenue growth of 5-7% through expanded service lines (orthodontics, cosmetic) and optimized scheduling. (3) Centralize back-office functions (billing, procurement, HR) to improve adjusted EBITDA margin from 25.5% toward 28%. Key risk: Dentist retention. Employed dentists may leave post-acquisition. Mitigant: equity incentives, competitive comp, and patient loyalty that follows the practice, not the dentist. Target returns: Enter at 7x adjusted EBITDA ($17.5M EV) with $7.5M of debt and $10M of equity. Fund $10M of add-ons half with debt and half with equity, so $15M of equity and $12.5M of debt in total. Exit at 11x on $6M EBITDA in Year 5 ($66M EV) with about $9.5M of debt left: $56.5M of equity, ~3.8x MOIC, ~30% IRR. Leaving out the add-on capital is the classic roll-up mistake; it would make this look far better than it is."
          },
          {
            type: "notes",
            id: "notes-4h"
          }
        ]
      },
      {
        id: "s4-debt",
        title: "4J. Financing the Deal",
        summary: "Structure a capital stack that clears its coverage covenant.",
        objectives: [
          "Map the LMM capital stack and know where each instrument sits",
          "Read the covenants that govern a deal after close",
          "Compute a DSCR and see why amortization, not leverage, binds",
          "Structure a Summit stack that clears a fixed-charge covenant",
        ],
        skillTags: ["Debt Structuring", "DSCR", "Capital Stack", "Summit HVAC"],
        timeEstimate: 15,
        suggestedQuestions: [
          "Why is the amortization schedule usually a tighter constraint than the leverage multiple?",
          "What does a seller note signal to a senior lender, and why do they like seeing it?",
        ],
        blocks: [
          {
            type: "text",
            content: "The leverage multiple gets the headlines, but deals live or die on the structure of the debt: who sits where in the stack, what it costs, how fast it amortizes, and what covenants it carries. In the LMM the menu is different from large-cap PE: banks are more conservative, mezzanine is expensive, and seller paper does real work."
          },
          {
            type: "metricTable",
            headers: ["Instrument", "Typical LMM Terms (Rule of Thumb)", "Position / Notes"],
            rows: [
              ["Senior bank debt", "SOFR + 300-450 bps, 5-7 yr, amortizing", "First lien on all assets. Cheapest money, tightest covenants, slowest to say yes."],
              ["Unitranche (private credit)", "SOFR + 550-700 bps, bullet or light am", "One lender replaces senior + mezz. Faster, more leverage, more expensive."],
              ["Mezzanine", "12-14% (often 10% cash + PIK), warrants sometimes", "Subordinated. Fills the gap when senior maxes out. Priced like it."],
              ["Seller note", "6-9%, subordinated, 3-5 yr", "Signals seller confidence, bridges valuation gaps, and lenders love seeing it behind them."],
              ["SBA 7(a)", "Prime + spread, 10 yr, $5M cap", "Personal guarantee required. The workhorse for sub-$5M deals and searchers, irrelevant above it."],
              ["Rollover equity", "10-30% of seller proceeds", "Not debt, but part of every sources conversation. Aligns the seller with the new owner's outcome."]
            ]
          },
          {
            type: "text",
            content: "Covenants are the tripwires: a maximum leverage covenant (debt/EBITDA below a ceiling that steps down over time) and a fixed charge coverage covenant (cash generated must cover debt service, capex, and taxes by a margin, typically 1.2-1.25x minimum). Breach does not usually mean default and seizure; it means the lender is now inside your tent, with fees, rate bumps, and veto power over cash."
          },
          {
            type: "text",
            content: "Work Summit. Use adjusted EBITDA $5.5M, maintenance capex ~$1.5M, and treat it as a pass-through so entity taxes are ignored. At 3.0x leverage ($16.5M senior debt, 9% rate, 7-year straight-line amortization), year-one debt service is $2.36M principal + $1.49M interest = $3.85M. Cash available is $5.5M less $1.5M capex = $4.0M. DSCR = $4.0M / $3.85M = 1.04x. The deal FAILS a 1.25x covenant even though '3x leverage on an HVAC business' sounds conservative. At 2.5x ($13.75M debt), service is $1.96M + $1.24M = $3.20M (rounded) and DSCR = 1.25x (1.249x before rounding), right at the line. The lesson: the amortization schedule, not the leverage multiple, is usually the binding constraint in the LMM, where banks want their money back in 5-7 years."
          },
          {
            type: "companyData",
            companyId: "summit-hvac",
            view: "metrics"
          },
          {
            type: "exercise",
            id: "ex-4j-dscr",
            q: "Summit at 2.5x leverage: $13.75M of senior debt at 9% with 7-year straight-line amortization. Adjusted EBITDA $5.5M, maintenance capex $1.5M, no entity-level taxes. What is the year-one DSCR?",
            inputMode: "quantitative",
            expected: { value: 1.25, unit: "x", label: "DSCR", bands: { exact: 0.02, close: 0.05, off: 0.15 } },
            answer: "Debt service = $13.75M / 7 = $1.96M principal + $13.75M x 9% = $1.24M interest = $3.20M (rounded). Cash available = $5.5M - $1.5M = $4.0M. DSCR = $4.0M / $3.20M = 1.25x, right at the usual covenant minimum (1.249x before rounding, so a strict lender would call it a miss). No cushion: one soft quarter and Summit trips the covenant. A buyer who wants margin for error either borrows less, negotiates a longer amortization, or replaces some of the senior with a seller note that defers principal."
          },
          {
            type: "exercise",
            id: "ex-4j-stack",
            q: "Design a capital stack for the $33M Summit acquisition (6x on $5.5M) that gets to at least 50% total debt without failing a 1.25x fixed charge covenant. Which instruments do you use and why?",
            inputMode: "qualitative",
            answer: "Start from the coverage math. Cash available is $4.0M, so at 1.25x total fixed charges cannot exceed $3.2M. The full $13.75M of senior already uses all of that, so stacking a seller note on top breaches: another $3-4M at 7-8% interest-only adds $0.21-0.32M of cash interest and DSCR falls to 1.14-1.17x. The answer is to swap senior for seller paper, not add to it. One stack that works: $11.0M senior (2.0x) at 9% over 7 years costs $1.57M of principal + $0.99M of interest = $2.56M. A $5.5M seller note at 8%, interest-only for 3 years, adds $0.44M. Total fixed charges are $3.00M and DSCR = $4.0M / $3.00M = 1.33x, with $16.5M of debt, exactly 50% of the price. The seller note works because it defers principal and keeps the seller invested in the transition; a PIK toggle on its interest adds room if a covenant gets tight. The other $16.5M is sponsor equity plus a 10-20% seller rollover. An alternative is a unitranche with ~1% amortization, which clears coverage easily but costs more and leaves the balance due at exit. What NOT to do: layer mezzanine at 13% on top of a full senior tranche; the coverage math dies. The general principle: in the LMM you buy leverage capacity with structure (seller paper, slower amortization, rollover) rather than with junior debt pricing. The remaining risk is year 4, when the note starts to amortize."
          },
          {
            type: "notes",
            id: "notes-4j"
          }
        ]
      }
    ]
  },

  // ===== SECTION 5: DEAL PROCESS & EXECUTION =====
  {
    id: "s5",
    title: "5. Deal Process & Execution",
    subsections: [
      {
        id: "s5a",
        title: "5A. Sourcing & Screening",
        summary: "Where deals come from, how to read a CIM, and what an IOI commits you to.",
        objectives: [
          "Distinguish brokered flow from proprietary flow and know the tradeoffs of each",
          "Read a teaser and CIM for what they are, and are not, telling you",
          "Understand what an IOI commits you to and what it does not",
          "Apply funnel discipline to a real sourcing decision",
        ],
        skillTags: ["Sourcing", "Screening", "CIM", "IOI", "Deal Funnel"],
        timeEstimate: 12,
        suggestedQuestions: [
          "Why would a fund pay a higher multiple for a brokered deal instead of finding it themselves?",
          "What should you assume a CIM is hiding?",
        ],
        blocks: [
          {
            type: "text",
            content: "Where LMM deals come from: brokered processes (business brokers, regional investment banks running limited auctions), proprietary outreach (direct mail, buy-side searchers, industry relationships), and intermediary networks. Proprietary flow means less competition and a better price, but longer cycles and more dead ends. Most funds run both channels at once because neither alone fills a pipeline."
          },
          {
            type: "text",
            content: "Teaser and CIM anatomy. The teaser is one or two anonymous pages: industry, size, and a few headline numbers, nothing that identifies the company. Sign an NDA and you get the CIM, the confidential information memorandum. Read a CIM as a sales document, not a data room. The add-backs are aggressive until proven otherwise (see 3E), the projections are the seller's best case, and what is NOT shown (customer names, monthly P&L, cohort detail) is your diligence list before you ever sign an LOI."
          },
          {
            type: "metricTable",
            headers: ["Funnel Stage", "Rule-of-Thumb Conversion", "What Kills Deals Here"],
            rows: [
              ["Teasers reviewed", "100", "Wrong size, sector, or geography"],
              ["CIMs read (NDA signed)", "30-40", "Concentration, declining revenue, broken add-backs"],
              ["IOIs submitted", "8-12", "Price expectations too far apart"],
              ["LOIs negotiated", "2-3", "Structure, exclusivity terms, financing confidence"],
              ["Deals closed", "1", "Diligence surprises, financing, cold feet"]
            ]
          },
          {
            type: "text",
            content: "The IOI, indication of interest, is a short non-binding letter: a valuation range, a structure sketch (cash, debt, rollover), and a financing outline. Its job is to stay in the process without overcommitting. Precision on price and terms is the LOI's job, not the IOI's. Submit an IOI too vague and you get dropped from the process; submit one too specific before you have real diligence and you box yourself in when the numbers change."
          },
          {
            type: "exercise",
            id: "ex-5a-1",
            q: "You have capacity to pursue one deal. The broker sends you a teaser for an HVAC business (think Summit) and your proprietary outreach surfaces a food distributor (think Coastal) whose owner has never spoken to another buyer. Same size, similar returns on paper. Which do you pursue and why?",
            inputMode: "qualitative",
            answer: "Weigh the tradeoffs rather than pick blindly. Proprietary: price advantage, maybe a full turn cheaper, no auction pressure, and better diligence access since you are the only buyer in the room. But it is slower, and an owner who has never spoken to a buyer may not be a committed seller, so early weeks can evaporate. Brokered: a committed seller with an organized data room and a defined timeline, but competition compresses returns and the CIM is polished to hide warts. The honest answer is it depends on conviction and bandwidth, but the discipline is the same funnel math either way, and a proprietary deal at 5x beats an auction win at 6.5x for the identical business. If capacity is truly scarce, that price gap alone should tip the decision toward proprietary, provided you can get a real signal of seller commitment (why are they selling, have they engaged advisors, is there a stated timeline) before committing weeks to it."
          },
          {
            type: "notes",
            id: "notes-5a"
          }
        ]
      },
      {
        id: "s5b",
        title: "5B. LOI & Exclusivity",
        summary: "Which LOI terms bind, why exclusivity matters, and when a re-trade is fair.",
        objectives: [
          "Identify which LOI terms are binding versus non-binding",
          "Understand why exclusivity is the seller's real concession",
          "Recognize the difference between a legitimate and a predatory re-trade",
          "Structure a response to a QoE finding discovered during exclusivity",
        ],
        skillTags: ["LOI", "Exclusivity", "Re-trade", "Deal Structure"],
        timeEstimate: 12,
        suggestedQuestions: [
          "What actually happens if a buyer breaches exclusivity?",
          "How do you tell a defensible re-trade from a predatory one?",
        ],
        blocks: [
          {
            type: "text",
            content: "The LOI converts a range into a number and buys the thing that actually matters: exclusivity. Almost everything in it is non-binding, except exclusivity, confidentiality, and sometimes a breakup provision. Sixty to ninety days of exclusivity is the seller taking their business off the market on your word, which is why reputation matters more than paper."
          },
          {
            type: "lineItemTable",
            headers: ["LOI Term", "What To Nail Down", "Common Mistake"],
            rows: [
              ["Price AND basis", "Dollar figure tied to a defined EBITDA and multiple", "Naming a price without naming whose EBITDA it is"],
              ["Structure", "Cash at close, seller note, rollover, earnout split", "Leaving structure 'to be discussed' and re-trading later"],
              ["Working capital", "Peg methodology agreed in principle", "Silence, then a six-figure fight at close (see 3C)"],
              ["Exclusivity", "Length, extensions, and what voids it", "Too short to finish QoE and legal"],
              ["Financing", "How firm is the debt, any financing contingency", "Overstating certainty, then renegotiating when the bank balks"],
              ["Key diligence items", "The 3-4 findings that would change price", "Hiding them, then surprising the seller in week 6"]
            ]
          },
          {
            type: "text",
            content: "Re-trading, cutting price during exclusivity, is sometimes legitimate (QoE finds real problems, see 3E) and sometimes predatory (planned all along). The market remembers. Brokers track which buyers close at their LOI number, and the ones who do not stop seeing good deals."
          },
          {
            type: "exercise",
            id: "ex-5b-1",
            q: "Your QoE on a deal under LOI at 5.5x on $4.0M adjusted EBITDA comes back at $3.4M of sustainable EBITDA (the difference is one-time other income and an indefensible add-back, exactly the Coastal pattern from 3E). Walk through your options and what each does to your reputation and the deal.",
            inputMode: "qualitative",
            answer: "Three real options. First, re-trade to 5.5x on $3.4M (about $18.7M instead of $22M), which is defensible because the basis changed, not the multiple; show the seller the QoE line by line rather than just naming a new number. Second, hold price but restructure: a seller note or earnout bridges the $3.3M gap and ties payment to the earnings actually being real, which keeps the headline price intact while shifting risk to where it belongs. Third, walk, the right call if the finding suggests deeper credibility problems (the seller knew and hid it) rather than an honest accounting gray area. What you never do is invent a new reason to cut price beyond the documented finding. A QoE-driven re-trade is process; an unexplained one is a reputation tax you pay on every future deal, because brokers and sellers talk."
          },
          {
            type: "notes",
            id: "notes-5b"
          }
        ]
      },
      {
        id: "s5c",
        title: "5C. Diligence Workstreams",
        summary: "Who does what in the 60-90 day diligence sprint, and in what order.",
        objectives: [
          "Map who owns each diligence workstream and what they deliver",
          "Distinguish confirmatory diligence from exploratory diligence",
          "Understand the databook discipline and why numbers must tie to source",
          "Treat data delays and evasive answers as diligence findings",
        ],
        skillTags: ["Diligence", "QoE", "Databook", "Deal Process"],
        timeEstimate: 12,
        suggestedQuestions: [
          "How do you sequence diligence spend across a 60-90 day exclusivity window?",
          "What is the difference between confirmatory and exploratory diligence?",
        ],
        blocks: [
          {
            type: "text",
            content: "Exclusivity starts a 60-90 day sprint with parallel workstreams, each owned by a specialist, all coordinated by the deal lead. Confirmatory diligence proves what the CIM claimed; exploratory diligence answers what the CIM never addressed. As a rule of thumb, budget $150-400K all-in for a LMM deal, with dead-deal costs baked into fund economics from the start."
          },
          {
            type: "metricTable",
            headers: ["Workstream", "Who Does It", "Deliverable"],
            rows: [
              ["Quality of earnings", "Accounting firm transaction advisory (see 3E)", "QoE report: sustainable EBITDA, proof of cash, NWC analysis"],
              ["Legal", "Deal counsel", "Purchase agreement, disclosure schedules, lien and litigation search"],
              ["Commercial", "Deal team plus customer calls", "Market position, customer references, churn and pipeline reality"],
              ["Insurance / benefits", "Broker review", "Coverage gaps, benefit liabilities, R&W insurance quote"],
              ["Environmental / regulatory", "Specialists as needed", "Phase I, licenses, compliance exposure"],
              ["Background", "Third-party service", "Litigation, liens, and history on the sellers and key managers"]
            ]
          },
          {
            type: "text",
            content: "The databook discipline: every number that matters gets tied to source documents (bank statements, tax returns, customer contracts), and the working capital peg gets negotiated on QoE data, not CIM data (cross-reference 3C). The deal lead's job is sequencing: kill-risk items first, expensive confirmatory work last, so you spend real money only once the deal has survived the cheap checks."
          },
          {
            type: "exercise",
            id: "ex-5c-1",
            q: "It is day 20 of a 75-day exclusivity on a Precision-like machine shop. Legal is clean so far, but the QoE is stuck waiting on monthly financials and two of your four scheduled customer calls went unreturned. The seller says everyone is just busy. What do you do?",
            inputMode: "qualitative",
            answer: "Treat data delays as signal, not friction. Escalate specifically: a written list of what is outstanding, a deadline, and a named consequence (exclusivity tolls or extends day-for-day on late items, so the seller bears the cost of slow-walking). Push the customer calls through the seller with structure: owner-introduced, scheduled, with a backup list if the first names go quiet again. Re-sequence spend so nothing expensive gets committed until the flow resumes; do not pay for the environmental Phase I while the QoE is stalled. If the top customer will not talk at all on a 28%-concentration business, that IS the diligence finding on its own, independent of anything else in the numbers, and price or structure has to absorb it."
          },
          {
            type: "notes",
            id: "notes-5c"
          }
        ]
      },
      {
        id: "s5d",
        title: "5D. Purchase Agreement & Close",
        summary: "How the purchase agreement allocates risk, from indemnity caps to closing.",
        objectives: [
          "Understand how reps and warranties allocate risk between buyer and seller",
          "Know the mechanics of indemnification caps, baskets, and survival periods",
          "Compare escrow and R&W insurance as risk-transfer tools",
          "Connect closing mechanics to the first-100-days value creation plan",
        ],
        skillTags: ["Purchase Agreement", "Indemnification", "Escrow", "Closing", "R&W Insurance"],
        timeEstimate: 13,
        suggestedQuestions: [
          "Why has R&W insurance become common even in LMM deals?",
          "What does cash-free debt-free actually mean at close?",
        ],
        blocks: [
          {
            type: "text",
            content: "The purchase agreement converts diligence into allocated risk. Reps and warranties are the seller's statements of fact about the business; indemnification is what happens when one turns out false. The negotiation is not whether the seller stands behind the business, it is for how much (cap), above what threshold (basket), and for how long (survival)."
          },
          {
            type: "lineItemTable",
            headers: ["Mechanism", "Typical LMM Range (Rule of Thumb)", "What It Does"],
            rows: [
              ["Indemnity cap", "10-20% of purchase price (fundamental reps higher)", "Ceiling on what the buyer can recover"],
              ["Basket", "0.5-1% of price, tipping or deductible", "No claims until losses cross the threshold"],
              ["Survival", "12-24 months general, longer for tax and fundamental", "How long claims can be brought"],
              ["Escrow / holdback", "5-15% of price, 12-24 months", "Money actually reachable without suing the seller"],
              ["R&W insurance", "Premium ~2.5-4% of coverage", "Shifts rep risk to an insurer; increasingly common even in LMM"],
              ["Working capital true-up", "Peg vs actual at close, collar around it", "Settles the NWC peg from 3C, 60-90 days post-close"]
            ]
          },
          {
            type: "text",
            content: "Closing mechanics in the LMM: cash-free debt-free means the seller keeps cash and pays off debt at close, and the flow of funds spreadsheet allocates every dollar (payoff letters, escrow funding, transaction fees, seller proceeds). The first 100 days start the moment the wire clears, which is why the value creation plan (Section 4 and the playbooks) is written before close, not after."
          },
          {
            type: "exercise",
            id: "ex-5d-1",
            q: "The seller of a BrightSmile-like dental platform balks at a 15% escrow, arguing their reps are clean and they need the proceeds for their next venture. Your QoE was clean but the roll-up has $3.2M of goodwill from prior acquisitions and integration-cost add-backs you only partially accepted. How do you respond, and what alternatives keep the deal moving?",
            inputMode: "qualitative",
            answer: "The escrow exists precisely because acquisition-heavy books carry rep risk that a clean QoE does not eliminate: prior acquisition liabilities, credentialing and compliance exposure across multiple practices, and earnout obligations owed to prior sellers that could surface post-close. Do not just concede the point. Alternatives that keep the deal moving: R&W insurance to replace most of the escrow, with the buyer paying or splitting the roughly 3% premium so the seller walks with more cash at close; a smaller escrow (7-8%) paired with a longer survival period specifically on the acquisition-related reps; or a seller note that doubles as security, so the same dollars serve both purposes. Trade cash-at-close for risk coverage rather than simply reducing the ask. If the seller rejects every risk-sharing structure offered, that reluctance itself is worth asking about directly."
          },
          {
            type: "notes",
            id: "notes-5d"
          }
        ]
      }
    ]
  }
];
