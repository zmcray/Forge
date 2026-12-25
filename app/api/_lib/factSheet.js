// The financials a grade is checked against. Built-in companies are resolved
// from our own data by id; generated ones arrive as numbers the client sends,
// so only known fields holding sane numbers survive.
import { COMPANIES } from "../../src/data/companies.js";
import { SCENARIOS } from "../../src/data/scenarios.js";
import { mergeScenario } from "../../src/utils/scenarios.js";

const MAX_NAMED_COMPANIES = 3;
const MAX_ADD_BACKS = 8;
const MAX_VALUE = 1e6;
// Add-back names are free-form in a generated company, so the client picks the
// words. Only these reach the prompt; any other add-back keeps its number alone.
const ADD_BACK_NAMES = new Set([
  "ownerPerks", "oneTimeExpenses", "aboveMarketRent", "belowMarketRent",
  "ownerComp", "ownerCompensation", "excessOwnerComp", "excessOwnerCompensation", "ownerSalary",
  "familyPayroll", "familyCompensation", "personalExpenses", "personalVehicles",
  "nonRecurringExpenses", "legalFees", "legalSettlement", "litigationCosts", "professionalFees",
  "relatedPartyRent", "relocationCosts", "facilityMove", "severance", "restructuringCosts",
  "recruitingFees", "systemImplementation", "erpImplementation", "charitableDonations",
  "managementFees", "stockCompensation", "insuranceRecovery",
]);

const INCOME_LINES = [
  ["revenue", "Revenue"],
  ["cogs", "COGS"],
  ["grossProfit", "Gross profit"],
  ["sgaExpense", "SG&A"],
  ["ownerComp", "Owner comp"],
  ["depreciation", "Depreciation"],
  ["amortization", "Amortization"],
  ["interestExpense", "Interest expense"],
  ["otherIncome", "Other income"],
  ["netIncome", "Net income"],
];
const BALANCE_LINES = [
  ["cash", "cash"],
  ["ar", "AR"],
  ["inventory", "inventory"],
  ["otherCurrentAssets", "other current assets"],
  ["ppe", "PP&E"],
  ["goodwill", "goodwill"],
  ["otherLtAssets", "other LT assets"],
  ["ap", "AP"],
  ["currentDebt", "current debt"],
  ["accruedExpenses", "accrued expenses"],
  ["ltDebt", "LT debt"],
  ["otherLtLiabilities", "other LT liabilities"],
  ["equity", "equity"],
];
const CASH_LINES = [
  ["netIncome", "net income"],
  ["da", "D&A"],
  ["changeWc", "working capital change"],
  ["capex", "capex"],
  ["debtPayments", "debt payments"],
  ["distributions", "distributions"],
];
const METRIC_LINES = [
  ["ebitda", "EBITDA ($M)"],
  ["adjustedEbitda", "Adjusted EBITDA ($M)"],
  ["ebitdaMargin", "EBITDA margin (%)"],
  ["adjustedEbitdaMargin", "Adjusted EBITDA margin (%)"],
  ["grossMargin", "Gross margin (%)"],
  ["revenueGrowth", "Revenue growth (%)"],
  ["recurringRevenuePct", "Recurring revenue (%)"],
  ["customerConcentration", "Top customer share (%)"],
  ["employeeCount", "Employees"],
  ["avgRevenuePerEmployee", "Revenue per employee ($M)"],
];

const isNumber = (v) =>
  typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= MAX_VALUE;
const isPair = (v) => Array.isArray(v) && v.length === 2 && v.every(isNumber);
const round = (v) => Number(v.toFixed(1));
const spaced = (key) => key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();

const listed = (source, lines) =>
  lines
    .filter(([key]) => isNumber(source?.[key]))
    .map(([key, label]) => `${label} ${source[key]}`)
    .join(", ");

/** Named add-backs, then numbered ones: "owner perks 0.4, add-back 1: 0.2". */
function addBackLine(addBacks) {
  let unnamed = 0;
  return Object.entries(addBacks ?? {})
    .filter(([, value]) => isNumber(value))
    .slice(0, MAX_ADD_BACKS)
    .map(([key, value]) =>
      ADD_BACK_NAMES.has(key) ? `${spaced(key)} ${value}` : `add-back ${++unnamed}: ${value}`,
    )
    .join(", ");
}

function derivedLines(data) {
  const is = data.incomeStatement ?? {};
  const bs = data.balanceSheet ?? {};
  const km = data.keyMetrics ?? {};
  const lines = [];
  const ebitdaLines = [
    is.netIncome,
    is.interestExpense,
    is.depreciation,
    is.amortization,
  ];
  if (ebitdaLines.every(isPair)) {
    lines.push(
      `EBITDA prior year ($M): ${round(ebitdaLines.reduce((t, l) => t + l[0], 0))}`,
    );
  }
  if ([bs.currentDebt, bs.ltDebt].every(isNumber)) {
    const debt = bs.currentDebt + bs.ltDebt;
    lines.push(`Total debt ($M): ${round(debt)}`);
    if (isNumber(bs.cash)) lines.push(`Net debt ($M): ${round(debt - bs.cash)}`);
    if (isNumber(km.adjustedEbitda) && km.adjustedEbitda > 0) {
      lines.push(`Total debt / adjusted EBITDA (x): ${round(debt / km.adjustedEbitda)}`);
    }
  }
  const revenue = is.revenue?.[1];
  if (isNumber(bs.ar) && isNumber(revenue) && revenue > 0) {
    lines.push(`Days sales outstanding: ${round((bs.ar / revenue) * 365)}`);
  }
  return lines;
}

/** Statement lines as text, or "" when the data holds nothing usable. */
function statements(data) {
  const is = data.incomeStatement ?? {};
  const years = isPair(is.years)
    ? `${is.years[0]} -> ${is.years[1]}`
    : "prior -> latest year";
  const income = INCOME_LINES.filter(([key]) => isPair(is[key])).map(
    ([key, label]) => `${label}: ${is[key][0]} -> ${is[key][1]}`,
  );
  const addBacks = addBackLine(is.addBacks);
  const balance = listed(data.balanceSheet, BALANCE_LINES);
  const cash = listed(data.cashFlow, CASH_LINES);
  const metrics = METRIC_LINES.filter(([key]) => isNumber(data.keyMetrics?.[key])).map(
    ([key, label]) => `${label}: ${data.keyMetrics[key]}`,
  );
  return [
    income.length && `Income statement ($M, ${years}):\n${income.join("\n")}`,
    addBacks && `Add-backs ($M, latest year): ${addBacks}`,
    balance && `Balance sheet ($M, latest only): ${balance}`,
    cash && `Cash flow ($M, latest): ${cash}`,
    metrics.length && `Key metrics (latest): ${metrics.join("; ")}`,
    ...derivedLines(data),
  ]
    .filter(Boolean)
    .join("\n");
}

function builtInSheet(companyId, scenarioId) {
  const base = COMPANIES.find((c) => c.id === companyId);
  if (!base) return null;
  let company = base;
  const header = [];
  if (scenarioId) {
    const scenario = SCENARIOS.find(
      (s) => s.id === scenarioId && s.companyId === companyId,
    );
    // Base figures would contradict the scenario, so give none at all.
    if (!scenario) return null;
    company = mergeScenario(base, scenario);
    header.push(
      `Scenario "${scenario.name}": ${scenario.description}`,
      "The balance sheet is the last close, before the scenario event.",
    );
  }
  return [
    `${company.name} | ${company.industry} | latest revenue $${company.revenue}M`,
    ...header,
    `Context: ${company.context}`,
    statements(company),
  ].join("\n");
}

// Learn prompts name companies but carry no id. Matched on the first word of
// the name, case-sensitively ("Summit", "TrueNorth").
const namedIn = (text) =>
  COMPANIES.filter((c) => new RegExp(`\\b${c.name.split(" ")[0]}\\b`).test(text)).slice(
    0,
    MAX_NAMED_COMPANIES,
  );

/** The fact sheet for one grading request, or null when there is none. */
export function buildFactSheet({
  companyId,
  scenarioId,
  companyFacts,
  questionText = "",
  companyContext,
}) {
  if (companyId) return builtInSheet(companyId, scenarioId);
  if (companyFacts) return statements(companyFacts) || null;
  // A payload with context but no id is from an older client and may be a
  // scenario, where base figures would mislead.
  if (companyContext) return null;
  const sheets = namedIn(questionText).map((c) => builtInSheet(c.id));
  return sheets.length ? sheets.join("\n\n") : null;
}
