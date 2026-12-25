/**
 * Paper LBO prompts, one per company. Revenue and adjusted EBITDA come from
 * companies.js at runtime, and the entry multiple is the Quick Screen price, so
 * every exercise judges one deal. Only the projection assumptions live here.
 *
 *   exitMultiple                  x adjusted EBITDA
 *   leverage                      x adjusted EBITDA, one tranche
 *   interestRate, growth          % a year
 *   marginStep                    points of EBITDA margin gained each year
 *   da, capex                     % of revenue
 *   workingCapital                % of the change in revenue
 *   minCash                       $M, funded at close
 *   setup    shown in the prompt: why these assumptions, never the result
 *   lesson   shown only in the debrief, through lboLesson; a function of the
 *            maximum entry multiple when it names one
 */
import { QUICK_SCREENS } from "./quickScreen.js";

export const LBO_TERMS = {
  years: 5,
  taxRate: 25,
  transactionFee: 2.5, // % of purchase price
  financingFee: 2, // % of debt
  hurdle: 25, // % IRR
};

/** The low end of the 20-25% return that lesson 4H calls typical, in %. */
export const TARGET_FLOOR = 20;

const ASSUMPTIONS = {
  "summit-hvac": {
    exitMultiple: 6.5, leverage: 3, interestRate: 9, minCash: 0.5,
    growth: 8, marginStep: 0.5, da: 3.5, capex: 4.5, workingCapital: 10,
    setup:
      "Growth slows to about half of last year's pace. Margin rises as service contracts become a bigger share of revenue, and a larger business earns a slightly better multiple.",
    lesson:
      "Growth does most of the work here, and debt paydown adds a solid second layer. The return leans on margin rising every year and on a better exit multiple, so test both before you rely on it. The full cash sweep also flatters the debt, here and in most of these deals. A loan repaid over seven years would leave year 1 cash short of the 1.25x cover that lenders want.",
  },
  "coastal-foods": {
    exitMultiple: 5, leverage: 2.5, interestRate: 10, minCash: 0.4,
    growth: 4, marginStep: 0, da: 3.5, capex: 2, workingCapital: 20,
    setup:
      "The base is the seller's adjusted EBITDA. Margin holds flat, with no credit for a pricing or procurement plan, and food distribution trades at the same multiple on the way out.",
    lesson:
      "With slow growth and no margin plan, repaying debt is the main source of return, and it is not enough at this price. The real deal is worse: the seller's EBITDA includes other income that a quality of earnings review would strip out, so the true entry multiple is higher than the one in the prompt.",
  },
  "precision-manufacturing": {
    exitMultiple: 5.5, leverage: 2.5, interestRate: 9.5, minCash: 0.4,
    growth: 7, marginStep: -0.5, da: 6, capex: 8, workingCapital: 20,
    setup:
      "One facility near capacity holds growth to about half of last year's pace, and new machines keep capex high. Margin gives back half a point a year, because part of last year's cost savings and the owner's own work will have to be replaced.",
    lesson:
      "An excellent margin does not rescue this price. Slipping margin eats more than a quarter of the revenue growth, so debt paydown carries the return. To clear the hurdle you need a lower price, or a funded plan to add capacity.",
  },
  "bright-dental": {
    exitMultiple: 8, leverage: 3.5, interestRate: 10, minCash: 0.3,
    growth: 6, marginStep: 0.5, da: 8, capex: 6.5, workingCapital: 8,
    setup:
      "The base is the seller's adjusted EBITDA. Existing offices only, with no new practices bought, so growth is a healthy same-store rate and far below last year's. Shared billing and scheduling lift margin a little each year, and a larger group sells for one more turn.",
    lesson:
      "Same-store growth alone does not carry this price. The real deal is worse, because the seller's EBITDA includes other income that will not come again. Either the price comes down, or the return has to come from buying more offices, which takes more capital.",
  },
  "apex-logistics": {
    exitMultiple: 3.5, leverage: 2.25, interestRate: 11, minCash: 0.5,
    growth: -4, marginStep: -0.4, da: 5.5, capex: 6.5, workingCapital: 10,
    setup:
      "Delivery volumes keep normalizing, so revenue falls each year and fixed costs squeeze the margin. Trucks still wear out, and the next buyer pays less for a smaller business. Shrinking working capital releases a little cash.",
    lesson:
      "A modest multiple is not a cheap price when EBITDA is falling. Fleet capex and interest absorb nearly all the cash, so the debt barely moves while the value above it shrinks. In real life the lender would be in control well before year 5.",
  },
  "truenorth-saas": {
    exitMultiple: 10, leverage: 3, interestRate: 9, minCash: 0.3,
    growth: 15, marginStep: 0, da: 5.5, capex: 4, workingCapital: 20,
    setup:
      "A deal priced on EBITDA, not on recurring revenue. Growth settles at about half of last year's rate, which existing customers alone could supply if they keep spending more. Sales hiring holds margin flat, and the buyer in year 5 pays the multiple you paid. The founders want to keep majority control, so modeling a purchase of the whole company is a simplification.",
    lesson: (maxMultiple) =>
      `This is a good business at a full price. Growth creates most of the value, and the return lands between 20% and 25%, where many funds would still invest. Growth of 18% a year would clear this hurdle, and so would paying ${maxMultiple.toFixed(1)}x or less, so the diligence question is how long the current rate can last.`,
  },
  "ironclad-construction": {
    exitMultiple: 5.5, leverage: 2, interestRate: 9, minCash: 1.5,
    growth: 6, marginStep: 0, da: 1.5, capex: 2, workingCapital: 30,
    setup:
      "Growth holds at last year's pace, backed by signed work, and margin stays flat. With a longer record of bonded work, the business sells for one more turn. Surety companies, which guarantee that a contractor finishes the job, want a strong balance sheet first, so debt stays low and minimum cash is high. Retainage, the part of each bill that clients hold back until the work is done, ties up working capital as revenue grows.",
    lesson:
      "The low price does much of the work, but light leverage means a large equity check. Debt paydown is the biggest driver, and the return lands between 20% and 25%. Going higher takes larger projects or a recurring service line, not more debt, because the surety limits it.",
  },
  "vitality-vet": {
    exitMultiple: 8, leverage: 3, interestRate: 9, minCash: 0.2,
    growth: 12, marginStep: 0, da: 6, capex: 5, workingCapital: 7,
    setup:
      "The existing three clinics only, with no new ones bought, so growth is slower than last year. The vets are already busy, so growth means hiring more of them, and their pay is why margin stays flat. At exit, a larger group sells for one more turn.",
    lesson:
      "Organic growth carries this deal, and the extra turn at exit takes it over the hurdle. The growth has to be staffed: at today's revenue per vet, year 5 needs about 12 vets against 7 now, in a national shortage. If hiring stalls, so does the return.",
  },
  "meridian-fulfillment": {
    exitMultiple: 7, leverage: 3, interestRate: 10, minCash: 0.5,
    growth: 10, marginStep: 0.2, da: 4.5, capex: 7, workingCapital: 15,
    setup:
      "Existing warehouses only. Without a fourth site capex eases a little, but it stays well above depreciation. Growth cools from last year, and automation lifts margin only slightly.",
    lesson:
      "EBITDA grows well, but capex and interest use up most of it, so little debt gets repaid. When a business reinvests this heavily, price it on EBITDA less capex, where the entry multiple is far higher than it looks.",
  },
};

export const LBO_CASES = Object.fromEntries(
  Object.entries(ASSUMPTIONS).map(([id, assumptions]) => [
    id,
    { entryMultiple: QUICK_SCREENS[id].priceMultiple, ...assumptions },
  ]),
);
