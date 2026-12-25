/**
 * Every line the learner fills in, by stage. `calc(v, m)` computes the line from
 * earlier lines `v` and the model `m`. The same function runs on the key's
 * earlier figures and on the learner's own, which is what makes carry-forward
 * grading honest. `work` spells out the arithmetic; `slips` are the common wrong
 * turns, so a miss can say what probably happened.
 */
import { formatMultiple, formatPercent, formatValue } from "./format";
import { interestOn, irrPercent, operatingYear, sweep, taxesOn } from "./lboMath";

export const money = (value) => {
  const text = `$${Math.abs(value).toFixed(2)}M`;
  return value <= -0.005 ? `-${text}` : text;
};
export const multiple = (value) => formatValue(value, "x");
export const formatLine = (value, unit) =>
  unit === "x" ? `${value < 0 ? "-" : ""}${Math.abs(value).toFixed(2)}x` : unit === "%" ? formatPercent(value) : money(value);

const dollars = (id, label, rest) => ({ id, label, unit: "$M", ...rest });
const ops = (m, year) => operatingYear(m.a, year);

/** Cash built by earlier years' sweeps, from the figures in `v`. */
function builtBefore(v, m, year) {
  let built = 0;
  for (let y = 1; y < year; y += 1) {
    built = sweep(y === 1 ? m.entry.debt : v[`debt${y - 1}`], built, v[`fcf${y}`]).builtCash;
  }
  return built;
}

const taxBase = (v, m, year, ebitda) => {
  const { da } = ops(m, year);
  const interest = interestOn(m.a, v[`debt${year - 1}`]);
  return { interest, taxes: taxesOn(m.a, { ebitda, da, interest }) };
};

const taxWork = (a, ebitda, da, interest) =>
  ebitda - da - interest > 0
    ? `${a.taxRate}% x (${money(ebitda)} EBITDA - ${money(da)} D&A - ${money(interest)} interest)`
    : "no taxable income after D&A and interest, so no tax";

/** Subtracting a negative working capital change reads better as an addition. */
const lessWorkingCapital = (wc) =>
  wc < 0 ? `+ ${money(-wc)} working capital released` : `- ${money(wc)} working capital`;

const SOURCES = [
  dollars("price", "Purchase price", {
    calc: (v, m) => m.a.entryMultiple * m.a.ebitda,
    work: (v, m) => `${multiple(m.a.entryMultiple)} x ${money(m.a.ebitda)} adjusted EBITDA`,
  }),
  dollars("debt", "Debt raised", {
    calc: (v, m) => m.a.leverage * m.a.ebitda,
    work: (v, m) => `${multiple(m.a.leverage)} x ${money(m.a.ebitda)} adjusted EBITDA`,
  }),
  dollars("fees", "Total fees", {
    note: "Transaction fees plus the financing fee",
    calc: (v, m) => (v.price * m.a.transactionFee + v.debt * m.a.financingFee) / 100,
    work: (v, m) => `${m.a.transactionFee}% x ${money(v.price)} price + ${m.a.financingFee}% x ${money(v.debt)} debt`,
    slips: [
      [(v, m) => (v.price * m.a.transactionFee) / 100, "This leaves out the financing fee on the debt."],
      [(v, m) => (v.price * (m.a.transactionFee + m.a.financingFee)) / 100, "The financing fee is charged on the debt, not on the price."],
    ],
  }),
  dollars("uses", "Total uses", {
    note: "Everything the cash at close has to pay for",
    calc: (v, m) => v.price + v.fees + m.a.minCash,
    work: (v, m) => `${money(v.price)} price + ${money(v.fees)} fees + ${money(m.a.minCash)} minimum cash`,
    slips: [
      [(v) => v.price + v.fees, "This leaves out the minimum cash funded at close."],
      [(v) => v.price, "This is the price alone. Fees and minimum cash need funding too."],
    ],
  }),
  dollars("equity", "Sponsor equity", {
    calc: (v) => v.uses - v.debt,
    work: (v) => `${money(v.uses)} total uses - ${money(v.debt)} debt`,
    slips: [
      [(v) => v.price - v.debt, "This is price less debt. The equity check also covers fees and minimum cash."],
    ],
  }),
];

const YEAR_ONE = [
  dollars("revenue1", "Revenue", {
    calc: (v, m) => ops(m, 1).revenue,
    work: (v, m) => `${money(m.a.revenue)} x ${(1 + m.a.growth / 100).toFixed(2)}`,
  }),
  dollars("ebitda1", "EBITDA", {
    calc: (v, m) => (v.revenue1 * ops(m, 1).margin) / 100,
    work: (v, m) => `${money(v.revenue1)} revenue x ${formatPercent(ops(m, 1).margin)} margin`,
    slips: [
      [(v, m) => (v.revenue1 * m.a.ebitda) / m.a.revenue, "This uses last year's margin. The change in margin starts in year 1."],
      [(v, m) => m.a.ebitda, "This is last year's EBITDA."],
    ],
  }),
  dollars("interest1", "Interest", {
    calc: (v, m) => interestOn(m.a, m.entry.debt),
    work: (v, m) => `${m.a.interestRate}% x ${money(m.entry.debt)} opening debt`,
  }),
  dollars("taxes1", "Cash taxes", {
    calc: (v, m) => taxesOn(m.a, { ebitda: v.ebitda1, da: ops(m, 1).da, interest: v.interest1 }),
    work: (v, m) => taxWork(m.a, v.ebitda1, ops(m, 1).da, v.interest1),
    slips: [
      [(v, m) => taxesOn(m.a, { ebitda: v.ebitda1, da: 0, interest: v.interest1 }), "This does not deduct D&A. It is not a cash cost, but it lowers taxable income."],
      [(v, m) => taxesOn(m.a, { ebitda: v.ebitda1, da: ops(m, 1).da, interest: 0 }), "This does not deduct interest, so it misses the tax shield."],
      [(v, m) => taxesOn(m.a, { ebitda: v.ebitda1, da: 0, interest: 0 }), "This taxes EBITDA. Deduct D&A and interest first."],
    ],
  }),
  dollars("fcf1", "Free cash flow", {
    note: "Cash left to repay debt",
    calc: (v, m) => v.ebitda1 - v.interest1 - v.taxes1 - ops(m, 1).capex - ops(m, 1).workingCapital,
    work: (v, m) =>
      `${money(v.ebitda1)} EBITDA - ${money(v.interest1)} interest - ${money(v.taxes1)} taxes - ${money(ops(m, 1).capex)} capex ${lessWorkingCapital(ops(m, 1).workingCapital)}`,
    slips: [
      [(v, m) => v.ebitda1 - v.interest1 - v.taxes1 - ops(m, 1).capex, "This leaves out the change in working capital."],
      [(v, m) => v.ebitda1 - v.interest1 - v.taxes1 - ops(m, 1).capex + ops(m, 1).workingCapital, "The working capital change has the wrong sign. Growth uses cash and shrinking releases it."],
      [(v, m) => v.ebitda1 - v.interest1 - v.taxes1 - ops(m, 1).workingCapital, "This leaves out capex."],
      [(v, m) => v.ebitda1 - v.interest1 - v.taxes1 - ops(m, 1).capex - ops(m, 1).workingCapital - ops(m, 1).da, "D&A is not a cash cost. EBITDA is already before it, so do not subtract it here."],
    ],
  }),
  dollars("debt1", "Closing debt", {
    calc: (v, m) => sweep(m.entry.debt, 0, v.fcf1).debt,
    work: (v, m) => `${money(m.entry.debt)} opening debt - ${money(v.fcf1)} free cash flow`,
  }),
];

const EBITDA_FIVE = dollars("ebitda5", "Year 5 EBITDA", {
  calc: (v, m) => ops(m, 5).ebitda,
  work: (v, m) => `${money(m.a.revenue)} x ${(1 + m.a.growth / 100).toFixed(2)}^5 = ${money(ops(m, 5).revenue)} revenue, x ${formatPercent(ops(m, 5).margin)} margin`,
  slips: [
    [(v, m) => (ops(m, 5).revenue * m.a.ebitda) / m.a.revenue, "This holds the margin at last year's level. Move it for all five years."],
    [(v, m) => ops(m, 4).ebitda, "This is year 4. Year 5 needs five years of growth."],
    [(v, m) => (m.a.revenue * (1 + (m.a.growth * 5) / 100) * ops(m, 5).margin) / 100, "This adds the growth rate five times. Growth compounds."],
  ],
});

const laterYear = (y) => {
  const ebitda = (v, m) => (y === 5 ? v.ebitda5 : ops(m, y).ebitda);
  const beforeTax = (v, m, interest) => ebitda(v, m) - interest - ops(m, y).capex - ops(m, y).workingCapital;
  return [
    dollars(`fcf${y}`, `Year ${y} free cash flow`, {
      calc: (v, m) => {
        const { interest, taxes } = taxBase(v, m, y, ebitda(v, m));
        return beforeTax(v, m, interest) - taxes;
      },
      work: (v, m) => {
        const { interest, taxes } = taxBase(v, m, y, ebitda(v, m));
        return `${money(ebitda(v, m))} EBITDA - ${money(interest)} interest (${m.a.interestRate}% x ${money(v[`debt${y - 1}`])}) - ${money(taxes)} taxes - ${money(ops(m, y).capex)} capex ${lessWorkingCapital(ops(m, y).workingCapital)}`;
      },
      slips: [
        [(v, m) => beforeTax(v, m, taxBase(v, m, y, ebitda(v, m)).interest), "This leaves out taxes."],
        [(v, m) => {
          const interest = interestOn(m.a, m.entry.debt);
          return beforeTax(v, m, interest) - taxesOn(m.a, { ebitda: ebitda(v, m), da: ops(m, y).da, interest });
        }, "This charges interest on the original debt. Use this year's opening balance."],
        [(v, m) => ebitda(v, m) - taxBase(v, m, y, ebitda(v, m)).taxes - ops(m, y).capex - ops(m, y).workingCapital, "This leaves out interest."],
      ],
    }),
    dollars(`debt${y}`, `Year ${y} closing debt`, {
      calc: (v, m) => sweep(v[`debt${y - 1}`], builtBefore(v, m, y), v[`fcf${y}`]).debt,
      work: (v, m) => {
        const { debt, builtCash } = sweep(v[`debt${y - 1}`], builtBefore(v, m, y), v[`fcf${y}`]);
        const paid = `${money(v[`debt${y - 1}`])} opening debt - ${money(v[`fcf${y}`])} free cash flow`;
        return debt === 0 ? `${paid}; debt is repaid and ${money(builtCash)} builds as cash` : paid;
      },
    }),
  ];
};

const LATER_YEARS = [
  ...laterYear(2), ...laterYear(3), ...laterYear(4), EBITDA_FIVE, ...laterYear(5),
];

const EXIT = [
  dollars("exitEv", "Exit enterprise value", {
    calc: (v, m) => m.a.exitMultiple * m.exit.ebitda,
    work: (v, m) => `${multiple(m.a.exitMultiple)} x ${money(m.exit.ebitda)} year 5 EBITDA`,
    slips: [
      [(v, m) => m.a.exitMultiple * m.a.ebitda, "This uses today's EBITDA. The buyer in year 5 pays for year 5 EBITDA."],
      [(v, m) => m.a.entryMultiple * m.exit.ebitda, "This uses the entry multiple."],
    ],
  }),
  dollars("netDebt", "Net debt at exit", {
    note: "Negative if cash is larger than debt", signed: true,
    calc: (v, m) => m.exit.debt - m.exit.cash,
    work: (v, m) => `${money(m.exit.debt)} closing debt - ${money(m.exit.cash)} closing cash`,
    slips: [
      [(v, m) => m.exit.debt, "This leaves out the cash in the business, which belongs to you at exit."],
      [(v, m) => m.exit.cash - m.exit.debt, "The sign is reversed. Net debt is debt less cash."],
    ],
  }),
  dollars("exitEquity", "Exit equity", {
    calc: (v) => v.exitEv - v.netDebt,
    work: (v) => `${money(v.exitEv)} enterprise value ${v.netDebt < 0 ? `+ ${money(-v.netDebt)} net cash` : `- ${money(v.netDebt)} net debt`}`,
    slips: [
      [(v) => v.exitEv, "This is enterprise value. Lenders are paid before you are."],
      [(v) => v.exitEv + v.netDebt, "Net debt has the wrong sign. Equity is enterprise value less net debt."],
    ],
  }),
  {
    id: "moic", label: "MOIC", unit: "x", note: "How many times your money you get back",
    calc: (v, m) => v.exitEquity / m.entry.equity,
    work: (v, m) => `${money(v.exitEquity)} exit equity / ${money(m.entry.equity)} sponsor equity`,
    slips: [
      [(v, m) => v.exitEquity / m.entry.equity - 1, "This is the gain over the check. MOIC counts all the money back, including the original check."],
      [(v, m) => v.exitEv / m.entry.equity, "This divides enterprise value. Use exit equity."],
      [(v, m) => v.exitEquity / m.entry.price, "This divides by the purchase price. Use the equity check."],
    ],
  },
  {
    id: "irr", label: "IRR", unit: "%", note: "The yearly return on your equity. Negative if the deal loses money", signed: true,
    calc: (v, m) => irrPercent(v.moic, m.a.years),
    work: (v, m) => `${formatMultiple(v.moic, { decimals: 2 })} ^ (1/${m.a.years}) - 1`,
    slips: [
      [(v, m) => ((v.moic - 1) / m.a.years) * 100, "This spreads the gain evenly over five years. IRR compounds."],
    ],
  },
];

export const STAGES = [
  { id: "sources", title: "Sources and uses", lines: SOURCES },
  { id: "yearOne", title: "Year 1", lines: YEAR_ONE },
  { id: "laterYears", title: "Years 2 to 5", lines: LATER_YEARS },
  { id: "exit", title: "Exit and verdict", lines: EXIT },
];

export const LINE_COUNT = STAGES.reduce((sum, stage) => sum + stage.lines.length, 0);

/** The correct figure for every line, in order. */
export function keyValues(model) {
  const v = {};
  for (const { lines } of STAGES) for (const line of lines) v[line.id] = line.calc(v, model);
  return v;
}
