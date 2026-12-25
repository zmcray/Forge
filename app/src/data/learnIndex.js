// Derived index of learnContent.js: subsection ids, titles, summaries, objectives, time estimates,
// skill tags, and exercise ids only. Exists so the EAGER bundle (useLearnProgress
// via HomeScreen/PracticeScreen) never imports the ~111 kB learnContent module.
// Do not edit by hand without updating learnContent; learnIndex.test.js
// re-derives this from learnContent and fails on any drift.
export const LEARN_INDEX = [
  {
    "id": "s1",
    "title": "1. Analyzing Financial Statements",
    "subsections": [
      {
        "id": "s1a",
        "title": "1A. Gross Margin",
        "summary": "What the business keeps after direct costs, and what that says about pricing power.",
        "objectives": [
          "Understand why gross margin is one of the first measures PE analyzes",
          "Build the gross margin formula from P&L components",
          "Calculate Summit Mechanical's gross margin"
        ],
        "timeEstimate": 6,
        "skillTags": [
          "Gross Margin",
          "Income Statement",
          "Summit HVAC"
        ],
        "exerciseIds": [
          "ex-1a-calc"
        ]
      },
      {
        "id": "s1b",
        "title": "1B. Net Margin",
        "summary": "How much revenue reaches the bottom line, and why that number misleads in LMM deals.",
        "objectives": [
          "Build the net margin formula",
          "Understand why net margin misleads in LMM PE",
          "See how owner discretionary spending distorts the bottom line"
        ],
        "timeEstimate": 6,
        "skillTags": [
          "Net Margin",
          "Income Statement",
          "Summit HVAC"
        ],
        "exerciseIds": [
          "ex-1b-calc"
        ]
      },
      {
        "id": "s1c",
        "title": "1C. EBITDA",
        "summary": "Build operating earnings from net income by adding back interest, taxes, depreciation, and amortization.",
        "objectives": [
          "Understand why PE uses EBITDA instead of net income",
          "Identify the four items EBITDA strips out",
          "Calculate Summit's EBITDA from scratch"
        ],
        "timeEstimate": 8,
        "skillTags": [
          "EBITDA",
          "Earnings",
          "Summit HVAC"
        ],
        "exerciseIds": [
          "ex-1c-calc"
        ]
      },
      {
        "id": "s1d",
        "title": "1D. Adjusted EBITDA",
        "summary": "Find the add-backs hiding in SG&A and see which ones a buyer will accept.",
        "objectives": [
          "Understand the difference between EBITDA and Adjusted EBITDA",
          "Explore SG&A to find hidden add-backs",
          "Calculate Summit's adjusted EBITDA",
          "Learn why owner comp is the most contested add-back"
        ],
        "timeEstimate": 10,
        "skillTags": [
          "Adjusted EBITDA",
          "Add-backs",
          "SG&A",
          "Summit HVAC"
        ],
        "exerciseIds": [
          "ex-1d-calc"
        ]
      }
    ]
  },
  {
    "id": "s2",
    "title": "2. First-Pass Screening Metrics",
    "subsections": [
      {
        "id": "s2a",
        "title": "2A. The Seven Key Metrics",
        "summary": "Seven metrics that screen a deal in under 10 minutes, run on two real cases.",
        "objectives": [
          "Learn the seven metrics that screen a deal in 10 minutes",
          "Screen Precision CNC against the benchmarks",
          "Screen BrightSmile Dental and make a go/no-go call"
        ],
        "timeEstimate": 12,
        "skillTags": [
          "Screening",
          "Benchmarks",
          "Precision CNC",
          "BrightSmile"
        ],
        "exerciseIds": [
          "ex-2a-1",
          "ex-2a-2"
        ]
      },
      {
        "id": "s2b",
        "title": "2B. Working Capital Metrics",
        "summary": "Turn a balance sheet into NWC, DSO, DIO, DPO, and the cash conversion cycle.",
        "objectives": [
          "Calculate net working capital (textbook and operating definitions)",
          "Calculate DSO, DIO, DPO, and the cash conversion cycle",
          "Apply working capital analysis to Coastal Fresh Foods",
          "Assess whether working capital helps or hurts the business"
        ],
        "timeEstimate": 20,
        "skillTags": [
          "Working Capital",
          "NWC",
          "DSO",
          "DPO",
          "CCC",
          "Coastal Foods"
        ],
        "exerciseIds": [
          "ex-2b-nwc-calc",
          "ex-2b-dso",
          "ex-2b-dio",
          "ex-2b-dpo",
          "ex-2b-ccc",
          "ex-2b-wc-assessment"
        ]
      }
    ]
  },
  {
    "id": "s3",
    "title": "3. Due Diligence Deep-Dive",
    "subsections": [
      {
        "id": "s3a",
        "title": "3A. Revenue Quality",
        "summary": "Tell durable revenue from fragile revenue, and see why recurring percentage alone misleads.",
        "objectives": [
          "Distinguish high-quality vs low-quality revenue",
          "Compare Summit vs Apex on revenue durability",
          "Understand why recurring % alone is misleading"
        ],
        "timeEstimate": 10,
        "skillTags": [
          "Revenue Quality",
          "Recurring Revenue",
          "Summit HVAC",
          "Apex Logistics"
        ],
        "exerciseIds": [
          "ex-3a-1"
        ]
      },
      {
        "id": "s3b",
        "title": "3B. EBITDA Quality",
        "summary": "Rank add-backs from most to least defensible and spot recurring costs in disguise.",
        "objectives": [
          "Rank add-backs from most to least defensible",
          "Compare add-back profiles across Summit and Precision",
          "Evaluate BrightSmile's $500K one-time claim",
          "Spot recurring costs disguised as adjustable"
        ],
        "timeEstimate": 12,
        "skillTags": [
          "EBITDA Quality",
          "Add-backs",
          "Summit HVAC",
          "Precision CNC",
          "BrightSmile"
        ],
        "exerciseIds": [
          "ex-3b-1"
        ]
      },
      {
        "id": "s3c",
        "title": "3C. Working Capital in DD",
        "summary": "How a working capital peg moves the purchase price at close.",
        "objectives": [
          "Understand working capital peg mechanics",
          "Calculate the close adjustment for Coastal's NWC",
          "Spot channel-stuffing red flags in AR spikes"
        ],
        "timeEstimate": 10,
        "skillTags": [
          "Working Capital",
          "NWC Peg",
          "DD",
          "Coastal Foods"
        ],
        "exerciseIds": [
          "ex-3c-1"
        ]
      },
      {
        "id": "s3d",
        "title": "3D. Leverage & Capital Structure",
        "summary": "How much debt a business can carry, and when adding more is a mistake.",
        "objectives": [
          "Understand leverage levels from conservative to distressed",
          "Calculate leverage ratios for Precision and Apex",
          "Assess additional debt capacity for each business"
        ],
        "timeEstimate": 10,
        "skillTags": [
          "Leverage",
          "Debt/EBITDA",
          "Capital Structure",
          "Precision CNC",
          "Apex"
        ],
        "exerciseIds": [
          "ex-3d-1"
        ]
      },
      {
        "id": "s3e",
        "title": "3E. Quality of Earnings",
        "summary": "Test whether reported earnings will repeat, and find the other income hiding in EBITDA.",
        "objectives": [
          "Understand what a QoE is and is not, and who commissions it",
          "Use proof of cash as the spine of every earnings analysis",
          "Spot the other-income trap hiding inside reported EBITDA",
          "Run a QoE-style haircut on Coastal's claimed adjusted EBITDA"
        ],
        "timeEstimate": 14,
        "skillTags": [
          "Quality of Earnings",
          "QoE",
          "Proof of Cash",
          "EBITDA Quality",
          "Coastal Foods"
        ],
        "exerciseIds": [
          "ex-3e-1"
        ]
      }
    ]
  },
  {
    "id": "s4",
    "title": "4. Key Concepts",
    "subsections": [
      {
        "id": "s4b",
        "title": "4A. LBO Economics",
        "summary": "Walk an LBO from entry to exit and check that the cash can fund the debt paydown.",
        "objectives": [
          "Understand the three value creation levers in PE",
          "Evaluate LBO viability for TrueNorth vs Ironclad",
          "Build Exit EV and MOIC step by step on a guided TrueNorth deal",
          "Run the same model against Vitality Pet Wellness on your own"
        ],
        "timeEstimate": 18,
        "skillTags": [
          "LBO",
          "MOIC",
          "Exit EV",
          "Leverage",
          "TrueNorth SaaS",
          "Vitality"
        ],
        "exerciseIds": [
          "ex-4b-exit-ev",
          "ex-4b-moic",
          "ex-4b-bear",
          "ex-4b-vitality"
        ]
      },
      {
        "id": "s4c",
        "title": "4B. Margin Drivers",
        "summary": "What makes margins expand or shrink, and what 200 bps is worth at exit.",
        "objectives": [
          "Analyze Coastal's margin compression problem",
          "Contrast with BrightSmile's labor leverage model",
          "Calculate enterprise value impact of 200bps margin improvement"
        ],
        "timeEstimate": 10,
        "skillTags": [
          "Margins",
          "Pricing Power",
          "Coastal Foods",
          "BrightSmile"
        ],
        "exerciseIds": [
          "ex-4c-1"
        ]
      },
      {
        "id": "s4d",
        "title": "4C. Cash Conversion",
        "summary": "Why the same EBITDA can produce very different amounts of cash.",
        "objectives": [
          "Calculate FCF and cash conversion for Meridian, TrueNorth, and Apex",
          "Understand why high EBITDA can produce low cash",
          "Explain Apex's 20% conversion gap to an investment committee"
        ],
        "timeEstimate": 10,
        "skillTags": [
          "Cash Conversion",
          "FCF",
          "Meridian",
          "TrueNorth SaaS",
          "Apex"
        ],
        "exerciseIds": [
          "ex-4d-1"
        ]
      },
      {
        "id": "s4e",
        "title": "4D. Customer Concentration",
        "summary": "When one customer is too much of the business, and how to structure around it.",
        "objectives": [
          "Learn the 20%/35% concentration thresholds",
          "Compare concentration risk across three companies",
          "Design deal protections for each risk level"
        ],
        "timeEstimate": 10,
        "skillTags": [
          "Concentration",
          "Risk",
          "Coastal Foods",
          "Apex",
          "TrueNorth"
        ],
        "exerciseIds": [
          "ex-4e-1"
        ]
      },
      {
        "id": "s4f",
        "title": "4E. Key-Person Risk",
        "summary": "What happens when the founder leaves, and the five deal terms that manage it.",
        "objectives": [
          "Assess founder dependency in Summit and Precision",
          "Design a 3-year founder transition plan",
          "Structure deal terms to align founder incentives"
        ],
        "timeEstimate": 10,
        "skillTags": [
          "Key-Person Risk",
          "Transition",
          "Summit HVAC",
          "Precision CNC"
        ],
        "exerciseIds": [
          "ex-4f-1"
        ]
      },
      {
        "id": "s4-qual",
        "title": "4F. Qualitative Due Diligence",
        "summary": "Five qualitative checks that explain why similar financials earn different multiples.",
        "objectives": [
          "Apply the 5-dimension qualitative framework: moats, process maturity, growth quality, scalability, customer transferability",
          "Walk through Summit on each dimension as a worked example",
          "Apply the framework to TrueNorth and identify what carries the premium multiple"
        ],
        "timeEstimate": 12,
        "skillTags": [
          "Qualitative DD",
          "Moats",
          "Process Maturity",
          "Scalability",
          "Summit HVAC",
          "TrueNorth SaaS"
        ],
        "exerciseIds": [
          "ex-4-qual"
        ]
      },
      {
        "id": "s4g",
        "title": "4G. Valuation Multiples",
        "summary": "Rule-of-thumb multiples by sector and what moves a company up or down the range.",
        "objectives": [
          "Know typical LMM multiples by sector",
          "Understand what drives multiples up or down",
          "Argue a valuation range for Summit against a broker's claim"
        ],
        "timeEstimate": 12,
        "skillTags": [
          "Valuation",
          "Multiples",
          "EV/EBITDA",
          "Summit HVAC",
          "TrueNorth"
        ],
        "exerciseIds": [
          "ex-4g-1"
        ]
      },
      {
        "id": "s4-rtn",
        "title": "4H. Return Analysis",
        "summary": "Measure a deal with MOIC, IRR, and cash-on-cash, then find which lever drove it.",
        "objectives": [
          "Calculate MOIC, IRR, and cash-on-cash for a PE deal",
          "Understand how hold period transforms identical MOIC into very different IRRs",
          "Decompose returns into the three PE value creation levers and judge which actually drove the result"
        ],
        "timeEstimate": 15,
        "skillTags": [
          "MOIC",
          "IRR",
          "Cash-on-Cash",
          "Returns",
          "TrueNorth SaaS"
        ],
        "exerciseIds": [
          "ex-4-rtn",
          "ex-4-rtn-bear"
        ]
      },
      {
        "id": "s4h",
        "title": "4I. Investment Thesis Structure",
        "summary": "Build a specific, testable argument for why a deal will make money.",
        "objectives": [
          "Learn the five components of a strong thesis",
          "Evaluate the BrightSmile roll-up thesis",
          "Write a 60-second investment thesis with bull/base/bear cases"
        ],
        "timeEstimate": 15,
        "skillTags": [
          "Thesis",
          "Value Creation",
          "BrightSmile",
          "Vitality Vet"
        ],
        "exerciseIds": [
          "ex-4h-1"
        ]
      },
      {
        "id": "s4-debt",
        "title": "4J. Financing the Deal",
        "summary": "Structure a capital stack that clears its coverage covenant.",
        "objectives": [
          "Map the LMM capital stack and know where each instrument sits",
          "Read the covenants that govern a deal after close",
          "Compute a DSCR and see why amortization, not leverage, binds",
          "Structure a Summit stack that clears a fixed-charge covenant"
        ],
        "timeEstimate": 15,
        "skillTags": [
          "Debt Structuring",
          "DSCR",
          "Capital Stack",
          "Summit HVAC"
        ],
        "exerciseIds": [
          "ex-4j-dscr",
          "ex-4j-stack"
        ]
      }
    ]
  },
  {
    "id": "s5",
    "title": "5. Deal Process & Execution",
    "subsections": [
      {
        "id": "s5a",
        "title": "5A. Sourcing & Screening",
        "summary": "Where deals come from, how to read a CIM, and what an IOI commits you to.",
        "objectives": [
          "Distinguish brokered flow from proprietary flow and know the tradeoffs of each",
          "Read a teaser and CIM for what they are, and are not, telling you",
          "Understand what an IOI commits you to and what it does not",
          "Apply funnel discipline to a real sourcing decision"
        ],
        "timeEstimate": 12,
        "skillTags": [
          "Sourcing",
          "Screening",
          "CIM",
          "IOI",
          "Deal Funnel"
        ],
        "exerciseIds": [
          "ex-5a-1"
        ]
      },
      {
        "id": "s5b",
        "title": "5B. LOI & Exclusivity",
        "summary": "Which LOI terms bind, why exclusivity matters, and when a re-trade is fair.",
        "objectives": [
          "Identify which LOI terms are binding versus non-binding",
          "Understand why exclusivity is the seller's real concession",
          "Recognize the difference between a legitimate and a predatory re-trade",
          "Structure a response to a QoE finding discovered during exclusivity"
        ],
        "timeEstimate": 12,
        "skillTags": [
          "LOI",
          "Exclusivity",
          "Re-trade",
          "Deal Structure"
        ],
        "exerciseIds": [
          "ex-5b-1"
        ]
      },
      {
        "id": "s5c",
        "title": "5C. Diligence Workstreams",
        "summary": "Who does what in the 60-90 day diligence sprint, and in what order.",
        "objectives": [
          "Map who owns each diligence workstream and what they deliver",
          "Distinguish confirmatory diligence from exploratory diligence",
          "Understand the databook discipline and why numbers must tie to source",
          "Treat data delays and evasive answers as diligence findings"
        ],
        "timeEstimate": 12,
        "skillTags": [
          "Diligence",
          "QoE",
          "Databook",
          "Deal Process"
        ],
        "exerciseIds": [
          "ex-5c-1"
        ]
      },
      {
        "id": "s5d",
        "title": "5D. Purchase Agreement & Close",
        "summary": "How the purchase agreement allocates risk, from indemnity caps to closing.",
        "objectives": [
          "Understand how reps and warranties allocate risk between buyer and seller",
          "Know the mechanics of indemnification caps, baskets, and survival periods",
          "Compare escrow and R&W insurance as risk-transfer tools",
          "Connect closing mechanics to the first-100-days value creation plan"
        ],
        "timeEstimate": 13,
        "skillTags": [
          "Purchase Agreement",
          "Indemnification",
          "Escrow",
          "Closing",
          "R&W Insurance"
        ],
        "exerciseIds": [
          "ex-5d-1"
        ]
      }
    ]
  }
];
