// Guards between the model's JSON and the client: normalize, check shape and
// ranges, compare reported metrics with the statements, then recompute them.
import { CompanySchema, QUANTITATIVE_TYPES, QUESTION_TYPES } from "./companySchema.js";
import { EXPECTED_UNITS } from "../../src/utils/expectedAnswer.js";

const CONSISTENCY_TOLERANCE = 0.3;
// These match the caps /api/chat applies to a generated company.
const MAX_NAME = 120;
const MAX_TEXT = 1000;
const MAX_FLAGS = 6;
const MAX_FLAG = 300;
const MAX_QUESTION = 500;
const MAX_ANSWER = 1500;

const clip = (value, max) => (typeof value === "string" ? value.slice(0, max) : value);
const clipList = (list) =>
  Array.isArray(list) ? list.slice(0, MAX_FLAGS).map((item) => clip(item, MAX_FLAG)) : list;
const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const round = (value, places) => Number(value.toFixed(places));
const sum = (values) => values.reduce((total, value) => total + value, 0);

// Qualitative questions carry no key; a null optional field means "absent".
function normalizeQuestion({ expected, ...question }, companyId, index) {
  const normalized = {
    ...question,
    q: clip(question.q, MAX_QUESTION),
    hint: clip(question.hint, MAX_QUESTION),
    answer: clip(question.answer, MAX_ANSWER),
    id: question.id || `${companyId}-q${index + 1}`,
  };
  if (QUANTITATIVE_TYPES.includes(question.type) && isObject(expected)) {
    normalized.expected = Object.fromEntries(
      Object.entries(expected).filter(([, value]) => value !== null)
    );
  }
  return normalized;
}

export function normalizeCompany(company) {
  const idBase = company.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "company";
  // Timestamped, so two companies sharing a name never share question ids.
  const id = `generated-${idBase}-${Date.now()}`;

  return {
    ...company,
    name: clip(company.name, MAX_NAME),
    industry: clip(company.industry, MAX_NAME),
    description: clip(company.description, MAX_TEXT),
    context: clip(company.context, MAX_TEXT),
    redFlags: clipList(company.redFlags),
    greenFlags: clipList(company.greenFlags),
    id,
    _generated: true,
    questions: company.questions.map((question, index) => normalizeQuestion(question, id, index)),
  };
}

// Structural walker driven by CompanySchema: verifies required objects/arrays
// exist and numeric leaves are finite numbers, so a malformed company can never
// reach the client and crash FinancialTable. Consistency arithmetic stays in
// checkCompanyConsistency; this only guards shape and types.
export function checkCompanyStructure(value, schema = CompanySchema, path = "company") {
  const errors = [];

  if (schema.type === "object") {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return [`${path} is not an object`];
    }
    for (const key of schema.required || []) {
      if (!(key in value)) errors.push(`${path}.${key} is missing`);
    }
    for (const [key, propSchema] of Object.entries(schema.properties || {})) {
      if (key in value) errors.push(...checkCompanyStructure(value[key], propSchema, `${path}.${key}`));
    }
    if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
      for (const [key, entry] of Object.entries(value)) {
        errors.push(...checkCompanyStructure(entry, schema.additionalProperties, `${path}.${key}`));
      }
    }
  } else if (schema.type === "array") {
    if (!Array.isArray(value)) return [`${path} is not an array`];
    if (schema.minItems && value.length < schema.minItems) {
      errors.push(`${path} has fewer than ${schema.minItems} items`);
    }
    if (schema.items) {
      value.forEach((item, index) => {
        errors.push(...checkCompanyStructure(item, schema.items, `${path}[${index}]`));
      });
    }
  } else if (schema.type === "number" || schema.type === "integer") {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      errors.push(`${path} is not a finite number`);
    }
  } else if (schema.type === "string" && typeof value !== "string") {
    errors.push(`${path} is not a string`);
  }

  return errors;
}

function checkRanges({ revenue, incomeStatement: is, balanceSheet, keyMetrics }) {
  const errors = [];
  const require = (ok, message) => { if (!ok) errors.push(message); };
  const nonNegative = (values) => values.every((value) => value >= 0);

  require(is.revenue.every((value) => value > 0 && value <= 1000), "revenue out of range");
  require(Math.abs(revenue - is.revenue[1]) <= CONSISTENCY_TOLERANCE, "top-level revenue differs from the income statement");
  require(is.cogs.every((value, year) => value >= 0 && value <= is.revenue[year]), "cogs out of range");
  for (const key of ["sgaExpense", "ownerComp", "depreciation", "amortization", "interestExpense"]) {
    require(nonNegative(is[key]), `${key} is negative`);
  }
  require(nonNegative(Object.values(is.addBacks)), "addBacks are negative");
  require(
    nonNegative(Object.entries(balanceSheet).filter(([key]) => key !== "equity").map(([, value]) => value)),
    "balance sheet has negative assets or liabilities"
  );
  for (const key of ["recurringRevenuePct", "customerConcentration"]) {
    require(keyMetrics[key] >= 0 && keyMetrics[key] <= 100, `${key} is not a percentage`);
  }
  require(keyMetrics.employeeCount >= 1, "employeeCount is not positive");
  return errors;
}

function isValidExpected(expected) {
  if (!isObject(expected)) return false;
  const { value, unit, label, range, bands } = expected;
  if (!Number.isFinite(value) || !EXPECTED_UNITS.includes(unit)) return false;
  if (label !== undefined && typeof label !== "string") return false;
  if (range !== undefined) {
    if (!Array.isArray(range) || range.length !== 2 || !range.every(Number.isFinite)) return false;
    if (value < range[0] || value > range[1]) return false;
  }
  if (bands !== undefined) {
    const { exact, close, off } = bands ?? {};
    if (![exact, close, off].every(Number.isFinite)) return false;
    if (exact < 0 || close < exact || off < close) return false;
  }
  return true;
}

function checkQuestions(questions) {
  const errors = [];
  for (const type of QUESTION_TYPES) {
    if (questions.filter((question) => question.type === type).length !== 1) {
      errors.push(`expected exactly one ${type} question`);
    }
  }
  if (questions.length !== QUESTION_TYPES.length) errors.push("expected exactly six questions");
  for (const question of questions) {
    if (QUANTITATIVE_TYPES.includes(question.type) && !isValidExpected(question.expected)) {
      errors.push(`${question.type} question has no usable answer key`);
    }
  }
  return errors;
}

/** Errors that make a company unusable. Shape first: the rest assumes it. */
export function validateCompany(company) {
  const shape = checkCompanyStructure(company);
  if (shape.length > 0) return shape;
  return [...checkRanges(company), ...checkQuestions(company.questions)];
}

// Every metric that follows arithmetically from the statements (latest year).
function computeMetrics({ incomeStatement: is, keyMetrics }) {
  const revenue = is.revenue[1];
  const ebitda =
    is.netIncome[1] + is.interestExpense[1] + is.depreciation[1] + is.amortization[1];
  const adjustedEbitda = ebitda + sum(Object.values(is.addBacks));
  return {
    ebitda: round(ebitda, 2),
    adjustedEbitda: round(adjustedEbitda, 2),
    ebitdaMargin: round((ebitda / revenue) * 100, 1),
    adjustedEbitdaMargin: round((adjustedEbitda / revenue) * 100, 1),
    grossMargin: round((is.grossProfit[1] / revenue) * 100, 1),
    revenueGrowth: round(((revenue - is.revenue[0]) / is.revenue[0]) * 100, 1),
    avgRevenuePerEmployee: round(revenue / keyMetrics.employeeCount, 3),
  };
}

export function deriveMetrics(company) {
  return {
    ...company,
    keyMetrics: { ...company.keyMetrics, ...computeMetrics(company) },
    cashFlow: { ...company.cashFlow, netIncome: company.incomeStatement.netIncome[1] },
  };
}

function almostEqual(actual, expected, tolerance = CONSISTENCY_TOLERANCE) {
  return Number.isFinite(actual) && Number.isFinite(expected) && Math.abs(actual - expected) <= tolerance;
}

// [metric, allowed difference, warning]
const METRIC_CHECKS = [
  ["revenueGrowth", 1, "Revenue growth does not match income statement"],
  ["grossMargin", 1, "Gross margin does not match income statement"],
  ["ebitda", 0.5, "EBITDA does not reconcile to net income plus I/D/A"],
  ["ebitdaMargin", 1, "EBITDA margin does not match EBITDA and revenue"],
  ["adjustedEbitda", 0.5, "Adjusted EBITDA does not equal EBITDA plus add-backs"],
  ["adjustedEbitdaMargin", 1, "Adjusted EBITDA margin does not match the statements"],
];

/** Where the model's own figures disagree; its answer prose may quote them. */
export function checkCompanyConsistency(company) {
  const { incomeStatement, keyMetrics, cashFlow } = company;
  if (!incomeStatement || !keyMetrics) {
    return ["Generated company is missing financial statements or metrics"];
  }

  const warnings = [];
  for (const year of [0, 1]) {
    const grossProfit = incomeStatement.revenue?.[year] - incomeStatement.cogs?.[year];
    if (!almostEqual(incomeStatement.grossProfit?.[year], grossProfit)) {
      warnings.push(`Gross profit mismatch in year ${year + 1}`);
    }
  }
  const computed = computeMetrics(company);
  for (const [key, tolerance, warning] of METRIC_CHECKS) {
    if (!almostEqual(keyMetrics[key], computed[key], tolerance)) warnings.push(warning);
  }
  if (!almostEqual(cashFlow?.netIncome, incomeStatement.netIncome?.[1])) {
    warnings.push("Cash flow net income differs from the income statement");
  }
  return warnings;
}
