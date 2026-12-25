/**
 * Paper LBO prompts, one per company. Revenue and adjusted EBITDA come from
 * companies.js at runtime; only the deal and projection assumptions live here.
 *
 *   entryMultiple, exitMultiple   x adjusted EBITDA
 *   leverage                      x adjusted EBITDA, one tranche
 *   interestRate, growth          % a year
 *   marginStep                    points of EBITDA margin gained each year
 *   da, capex                     % of revenue
 *   workingCapital                % of the change in revenue
 *   minCash                       $M, funded at close
 *   setup    shown in the prompt: why these assumptions, never the result
 *   lesson   shown only in the debrief
 */
export const LBO_TERMS = {
  years: 5,
  taxRate: 25,
  transactionFee: 2.5, // % of purchase price
  financingFee: 2, // % of debt
  hurdle: 25, // % IRR
};

export const LBO_CASES = {
  "summit-hvac": {
    entryMultiple: 6, exitMultiple: 6.5, leverage: 3, interestRate: 9, minCash: 0.5,
    growth: 8, marginStep: 0.5, da: 3.5, capex: 4.5, workingCapital: 10,
    setup:
      "Growth slows to about half of last year's pace. Margin rises as service contracts become a bigger share of revenue, and a larger business earns a slightly better multiple.",
    lesson:
      "Growth does most of the work here, and debt paydown adds a solid second layer. The return leans on margin rising every year and on a better exit multiple, so test both before you rely on it. The 100% sweep also flatters the debt: with seven-year amortization, 3.0x fails a 1.25x coverage covenant on this company.",
  },
  "coastal-foods": {
    entryMultiple: 5, exitMultiple: 5, leverage: 2.5, interestRate: 10, minCash: 0.4,
    growth: 4, marginStep: 0, da: 3.5, capex: 2, workingCapital: 20,
    setup:
      "The base is the seller's adjusted EBITDA. Margin holds flat, with no credit for a pricing or procurement plan, and food distribution trades at the same multiple on the way out.",
    lesson:
      "With slow growth and no margin plan, repaying debt is the main source of return, and it is not enough at this price. The real deal is worse: the seller's EBITDA includes other income that a quality of earnings review would strip out, so the true entry multiple is higher than the one in the prompt.",
  },
  "precision-manufacturing": {
    entryMultiple: 5, exitMultiple: 5, leverage: 2.5, interestRate: 9.5, minCash: 0.4,
    growth: 5, marginStep: -0.5, da: 6, capex: 8, workingCapital: 20,
    setup:
      "One facility near capacity limits growth. Margin gives back half a point a year, because part of last year's cost savings and the owner's own work will have to be replaced. CNC machines keep capex high.",
    lesson:
      "An excellent margin does not rescue a deal with limited growth. Slipping margin eats much of the revenue growth, so debt paydown carries the return. To clear the hurdle you need a lower price, or a funded plan to add capacity.",
  },
  "bright-dental": {
    entryMultiple: 7, exitMultiple: 8, leverage: 3.5, interestRate: 10, minCash: 0.3,
    growth: 10, marginStep: 0.5, da: 8, capex: 6, workingCapital: 8,
    setup:
      "Existing offices only, with no new practices bought. Shared billing and scheduling lift margin a little each year, and a larger group sells for one more turn.",
    lesson:
      "The deal clears on the growth of the existing offices, before any acquisitions. Check how much of last year's growth was bought rather than earned, because growth is the assumption that matters most here.",
  },
  "apex-logistics": {
    entryMultiple: 4, exitMultiple: 3.5, leverage: 2.25, interestRate: 11, minCash: 0.5,
    growth: -4, marginStep: -0.4, da: 5.5, capex: 6.5, workingCapital: 10,
    setup:
      "Delivery volumes keep normalizing, so revenue falls each year and fixed costs squeeze the margin. Trucks still wear out. Shrinking working capital releases a little cash.",
    lesson:
      "A low multiple is not a cheap price when EBITDA is falling. Fleet capex and interest absorb nearly all the cash, so the debt barely moves while the value above it shrinks. In real life the lender would be in control well before year 5.",
  },
  "truenorth-saas": {
    entryMultiple: 8, exitMultiple: 8, leverage: 3, interestRate: 9, minCash: 0.3,
    growth: 12, marginStep: 0, da: 5.5, capex: 4, workingCapital: 20,
    setup:
      "A negotiated deal priced on EBITDA. Growth settles well below last year's rate, sales hiring holds margin flat, and the buyer in year 5 pays the multiple you paid.",
    lesson:
      "This is a good business at a full price. Growth creates most of the value, but at this entry multiple the equity check is large and a flat exit multiple gives no help. Faster growth would clear the hurdle, so the diligence question is how long the current rate can last.",
  },
  "ironclad-construction": {
    entryMultiple: 5.5, exitMultiple: 5.5, leverage: 2, interestRate: 9, minCash: 1.5,
    growth: 4, marginStep: 0, da: 1.5, capex: 2, workingCapital: 30,
    setup:
      "Surety companies want a strong balance sheet before they bond a project, so debt stays low and minimum cash is high. Retainage ties up working capital as revenue grows.",
    lesson:
      "Light leverage means a large equity check, and steady growth cannot make up for it. Debt paydown is the biggest driver, yet the deal still falls well short. A higher return would need larger projects or a new recurring service line, not more debt.",
  },
  "vitality-vet": {
    entryMultiple: 7, exitMultiple: 8, leverage: 3, interestRate: 9, minCash: 0.2,
    growth: 14, marginStep: 0, da: 6, capex: 5, workingCapital: 7,
    setup:
      "The existing three clinics only, with no new ones bought, so growth is slower than last year. Margin holds, and a larger group sells for one more turn.",
    lesson:
      "Organic growth carries this deal and the extra turn at exit is a bonus. The risk is size: three clinics and a handful of vets produce all of the EBITDA, so losing even two vets would put the plan at risk.",
  },
  "meridian-fulfillment": {
    entryMultiple: 7, exitMultiple: 7, leverage: 3, interestRate: 10, minCash: 0.5,
    growth: 8, marginStep: 0.2, da: 4.5, capex: 7.5, workingCapital: 15,
    setup:
      "Warehouses and automation keep capex well above depreciation. Growth cools from last year, and automation lifts margin only slightly.",
    lesson:
      "EBITDA grows well, but capex and interest use up most of it, so little debt gets repaid. When a business reinvests this heavily, price it on EBITDA less capex, where the entry multiple is far higher than it looks.",
  },
};
