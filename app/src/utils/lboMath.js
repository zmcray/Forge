/**
 * Paper LBO model. Pure: base figures and assumptions in, the whole deal out.
 *
 * Conventions, stated to the learner in the prompt: cash-free debt-free
 * purchase, year-end cash flows, interest on opening debt, 100% cash sweep on
 * one tranche, minimum cash funded at close and returned at exit, fees not
 * deductible, no tax on a loss and no carry-forward of it.
 */
import { LBO_CASES, LBO_TERMS } from "../data/lboCases.js";
import { calculateBridge, calculateIRR } from "./bridgeMath.js";

export const DRIVERS = ["ebitdaGrowth", "multipleExpansion", "debtPaydown"];

/** IRR in %. Equity that is gone is a total loss, not an undefined return. */
export const irrPercent = (moic, years) => (moic <= 0 ? -100 : calculateIRR(moic, years) * 100);

/** The company's own latest figures with its case assumptions. */
export function lboInputs(company) {
  return {
    ...LBO_TERMS,
    ...LBO_CASES[company.id],
    revenue: company.revenue,
    ebitda: company.keyMetrics.adjustedEbitda,
  };
}

/** Sweep one year of cash: repay debt first, then build cash. A shortfall uses built cash, then borrows. */
export function sweep(openingDebt, builtCash, freeCashFlow) {
  const owed = openingDebt - builtCash - freeCashFlow;
  return { debt: Math.max(0, owed), builtCash: Math.max(0, -owed) };
}

export const yearMargin = (a, year) => (a.ebitda / a.revenue) * 100 + a.marginStep * year;
export const yearRevenue = (a, year) => a.revenue * (1 + a.growth / 100) ** year;

/** The lines that do not depend on debt. */
export function operatingYear(a, year) {
  const revenue = yearRevenue(a, year);
  const margin = yearMargin(a, year);
  return {
    year,
    revenue,
    margin,
    ebitda: (revenue * margin) / 100,
    da: (revenue * a.da) / 100,
    capex: (revenue * a.capex) / 100,
    workingCapital: ((revenue - yearRevenue(a, year - 1)) * a.workingCapital) / 100,
  };
}

export const interestOn = (a, debt) => (debt * a.interestRate) / 100;
export const taxesOn = (a, { ebitda, da, interest }) =>
  Math.max(0, ((ebitda - da - interest) * a.taxRate) / 100);

export function buildModel(a) {
  const price = a.entryMultiple * a.ebitda;
  const debt = a.leverage * a.ebitda;
  const fees = (price * a.transactionFee + debt * a.financingFee) / 100;
  const totalUses = price + fees + a.minCash;
  const equity = totalUses - debt;
  const entry = { price, debt, fees, minCash: a.minCash, totalUses, equity };

  let position = { debt, builtCash: 0 };
  const years = Array.from({ length: a.years }, (_, i) => {
    const ops = operatingYear(a, i + 1);
    const openingDebt = position.debt;
    const interest = interestOn(a, openingDebt);
    const taxes = taxesOn(a, { ...ops, interest });
    const freeCashFlow = ops.ebitda - interest - taxes - ops.capex - ops.workingCapital;
    position = sweep(openingDebt, position.builtCash, freeCashFlow);
    return {
      ...ops, openingDebt, interest, taxes, freeCashFlow,
      closingDebt: position.debt,
      builtCash: position.builtCash,
      cash: a.minCash + position.builtCash,
    };
  });

  const last = years[years.length - 1];
  const ev = a.exitMultiple * last.ebitda;
  const netDebt = last.closingDebt - last.cash;
  const exitEquity = ev - netDebt;
  const moic = exitEquity / equity;
  const exit = {
    ebitda: last.ebitda, ev, debt: last.closingDebt, cash: last.cash,
    netDebt, equity: exitEquity, moic, irr: irrPercent(moic, a.years),
  };
  const model = { a, entry, years, exit };
  return { ...model, split: valueSplit(model), clearsHurdle: exit.irr >= a.hurdle };
}

export const buildCaseModel = (company) => buildModel(lboInputs(company));

/**
 * Where the equity gain came from: the app's standard three-way bridge plus the
 * fees, which are paid on day one and never come back. Sums to the gain.
 */
export function valueSplit({ a, entry, exit }) {
  const { ebitdaGrowth, multipleExpansion, debtPaydown } = calculateBridge(
    { ebitda: a.ebitda, multiple: a.entryMultiple, enterpriseValue: entry.price, netDebt: entry.debt - entry.minCash },
    { ebitda: exit.ebitda, multiple: a.exitMultiple, enterpriseValue: exit.ev, netDebt: exit.netDebt },
    a.years,
  );
  const split = { ebitdaGrowth, multipleExpansion, debtPaydown, fees: -entry.fees, gain: exit.equity - entry.equity };
  // "Biggest" means the largest move in either direction, so a losing deal has an answer too.
  const biggest = DRIVERS.reduce((best, key) => (Math.abs(split[key]) > Math.abs(split[best]) ? key : best));
  return { ...split, biggest };
}

/**
 * Round parts so the printed parts add to the printed total: the rounding
 * remainder goes to the largest part, where it is least visible.
 */
export function roundToTotal(parts, total, decimals = 1) {
  const unit = 10 ** decimals;
  const units = parts.map((part) => Math.round(part * unit));
  const remainder = Math.round(total * unit) - units.reduce((sum, n) => sum + n, 0);
  const largest = units.reduce((best, n, i) => (Math.abs(n) > Math.abs(units[best]) ? i : best), 0);
  units[largest] += remainder;
  return units.map((n) => (n === 0 ? 0 : n / unit));
}

/** IRR for each pair of entry and exit multiples, debt held at the same dollars. */
export function irrSensitivity(a, steps = [-1, -0.5, 0, 0.5, 1]) {
  const exits = steps.map((step) => a.exitMultiple + step);
  const rows = steps.map((step) => {
    const entryMultiple = a.entryMultiple + step;
    return {
      entryMultiple,
      irrs: exits.map((exitMultiple) => buildModel({ ...a, entryMultiple, exitMultiple }).exit.irr),
    };
  });
  return { exits, rows };
}

/** The entry multiple at which the IRR equals the hurdle, debt held at the same dollars. */
export function maxEntryMultiple({ a, entry, exit }) {
  const maxEquity = exit.equity / (1 + a.hurdle / 100) ** a.years;
  const fundedOutsidePrice = a.minCash + (entry.debt * a.financingFee) / 100;
  const price = (maxEquity + entry.debt - fundedOutsidePrice) / (1 + a.transactionFee / 100);
  return price / a.ebitda;
}

/**
 * The maximum as every exercise states it: one decimal, rounded down so that
 * paying it still clears the hurdle. Pass `hurdle` to test another return.
 */
export const statedMaxMultiple = (model, hurdle = model.a.hurdle) =>
  Math.floor(maxEntryMultiple({ ...model, a: { ...model.a, hurdle } }) * 10 + 1e-9) / 10;

/** The stated maximum in $M, so the multiple and the price shown beside it tie. */
export const statedMaxPrice = (model) => statedMaxMultiple(model) * model.a.ebitda;

/** The debrief lesson. A lesson that names the maximum multiple is a function of it. */
export function lboLesson(model) {
  const { lesson } = model.a;
  return typeof lesson === "function" ? lesson(statedMaxMultiple(model)) : lesson;
}

/** The weakest year of (EBITDA - capex - taxes) / interest, or null once there is no interest. */
export function lowestCoverage({ years }) {
  const covered = years
    .filter((y) => y.interest > 0)
    .map((y) => ({ year: y.year, ratio: (y.ebitda - y.capex - y.taxes) / y.interest }));
  return covered.length ? covered.reduce((low, y) => (y.ratio < low.ratio ? y : low)) : null;
}
