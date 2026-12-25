// Second arg accepts a bare number (legacy decimals positional) or an options object.
function normalizeOpts(opts) {
  return typeof opts === "number" ? { decimals: opts } : opts;
}

// Sign convention shared by all formatters: negatives always carry "-",
// `signed: true` adds "+" for strictly positive values, zero stays unsigned.
function signPrefix(val, signed) {
  if (val < 0) return "-";
  return signed && val > 0 ? "+" : "";
}

export function formatCurrency(val, opts = {}) {
  const { decimals = 1, signed = false } = normalizeOpts(opts);
  if (val == null || isNaN(val)) return "$--";
  return `${signPrefix(val, signed)}$${Math.abs(val).toFixed(decimals)}M`;
}

export function formatPercent(val, { decimals = 1, signed = false } = {}) {
  if (val == null || isNaN(val)) return "--%";
  return `${signPrefix(val, signed)}${Math.abs(val).toFixed(decimals)}%`;
}

export function formatMultiple(val, { decimals = 1, signed = false } = {}) {
  if (val == null || isNaN(val)) return "--x";
  return `${signPrefix(val, signed)}${Math.abs(val).toFixed(decimals)}x`;
}

export function formatCurrencyK(valInMillions, decimals = 0) {
  if (valInMillions == null || isNaN(valInMillions)) return "$--";
  const k = valInMillions * 1000;
  return `$${k.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}K`;
}

/** A company figure with its unit. Every path is $M unless its name says otherwise. */
export function formatDataPoint(value, path) {
  if (value == null) return "N/A";
  if (Array.isArray(value)) value = value[value.length - 1];
  if (path === "keyMetrics.avgRevenuePerEmployee") return formatCurrencyK(value);
  if (path === "keyMetrics.employeeCount") return String(value);
  if (/(Pct|Margin|Growth|Concentration)$/.test(path)) return `${value}%`;
  return formatCurrency(value, Number.isInteger(Math.round(value * 1000) / 100) ? 1 : 2);
}

export function extractNumericValue(text) {
  // Days first: working-capital answers like "DSO = ($6.8M / $48.2M) x 365 = 51.5 days"
  // would otherwise match the $M inside the formula. Word-boundary on "days?" avoids
  // false positives like "45-day benchmark".
  const daysMatch = text.match(/([\d,]*\.?\d+)\s*days?\b/i);
  if (daysMatch) {
    return { value: parseFloat(daysMatch[1].replace(/,/g, "")), unit: "days" };
  }
  // Matches optional negative sign or parenthetical negatives, optional $, commas, decimals
  const pctMatch = text.match(/[(-]?\s*\$?\s*([\d,]*\.?\d+)\s*%\s*\)?/);
  if (pctMatch) {
    const raw = parseFloat(pctMatch[1].replace(/,/g, ""));
    const neg = /^\(|^-/.test(text.trim());
    return { value: neg ? -raw : raw, unit: "%" };
  }
  const dollarMatch = text.match(/[(-]?\s*\$\s*([\d,]*\.?\d+)\s*M\s*\)?/);
  if (dollarMatch) {
    const raw = parseFloat(dollarMatch[1].replace(/,/g, ""));
    const neg = /\(\s*\$/.test(text) || /-\s*\$/.test(text);
    return { value: neg ? -raw : raw, unit: "$M" };
  }
  const xMatch = text.match(/[(-]?\s*([\d,]*\.?\d+)\s*x\s*\)?/);
  if (xMatch) {
    const raw = parseFloat(xMatch[1].replace(/,/g, ""));
    const neg = /^\(|^-/.test(text.trim());
    return { value: neg ? -raw : raw, unit: "x" };
  }
  return null;
}

export function formatUnit(unit) {
  if (unit === "%") return "%";
  if (unit === "$M") return "M";
  if (unit === "x") return "x";
  if (unit === "days") return " days";
  return "";
}

const VALUE_AFFIXES = {
  "%": ["", "%"],
  "$M": ["$", "M"],
  $: ["$", ""],
  x: ["", "x"],
  days: ["", " days"],
};

// One decimal minimum, two when they carry information: 2 -> "2.0", 7.25 -> "7.25".
function formatDigits(value) {
  const abs = Math.abs(value);
  const twoPlaces = abs.toFixed(2);
  return twoPlaces.endsWith("0") ? abs.toFixed(1) : twoPlaces;
}

/** A number with its answer-key unit: "-$0.6M", "16.9%", "51.5 days". */
export function formatValue(value, unit) {
  const [prefix, suffix] = VALUE_AFFIXES[unit] ?? ["", ""];
  return `${signPrefix(value, false)}${prefix}${formatDigits(value)}${suffix}`;
}

/** The answer key as text; a range reads "$5.7 to 7.6M". */
export function formatExpected({ value, unit, range }) {
  if (!range) return formatValue(value, unit);
  const [prefix, suffix] = VALUE_AFFIXES[unit] ?? ["", ""];
  return `${prefix}${range.map(formatDigits).join(" to ")}${suffix}`;
}

/**
 * Parse what a person types into a numeric answer box: "$7.25M", "1,234.5",
 * "-0.6", "(0.6)", "16.9 %", "51.5 days". Null when it is not one plain number.
 */
export function parseNumericInput(text) {
  const cleaned = text.trim().replace(/\u2212/g, "-").replace(/[$,\s]/g, "");
  const match = cleaned.match(/^(\()?([+-]?)(\d+\.?\d*|\.\d+)(?:%|m|mm|x|days?)?(\))?$/i);
  if (!match || Boolean(match[1]) !== Boolean(match[4])) return null;
  const magnitude = parseFloat(match[3]);
  return match[1] || match[2] === "-" ? -magnitude : magnitude;
}

export function formatDelta(userVal, modelVal, unit) {
  const delta = userVal - modelVal;
  const sign = delta >= 0 ? "+" : "-";
  const abs = Math.abs(delta);
  if (unit === "%") return `${sign}${abs.toFixed(1)}pp`;
  if (unit === "$M") return `${sign}$${abs.toFixed(1)}M`;
  if (unit === "x") return `${sign}${abs.toFixed(1)}x`;
  if (unit === "days") return `${sign}${abs.toFixed(1)} days`;
  return `${sign}${abs.toFixed(1)}`;
}

// Diagnostic scoring tolerance bands (industry-calibrated)
// Returns: "exact" | "close" | "off" | "way_off"
export function getDeltaBand(delta, unit) {
  const abs = Math.abs(delta);
  if (unit === "%") {
    if (abs < 0.5) return "exact";
    if (abs < 2) return "close";
    if (abs < 5) return "off";
    return "way_off";
  }
  if (unit === "x") {
    if (abs < 0.2) return "exact";
    if (abs < 0.5) return "close";
    if (abs < 1.5) return "off";
    return "way_off";
  }
  if (unit === "$M") {
    if (abs < 0.2) return "exact";
    if (abs < 1) return "close";
    if (abs < 3) return "off";
    return "way_off";
  }
  if (unit === "days") {
    // Working-capital days metrics (DSO/DIO/DPO/CCC). Healthy bands sit in the 30-45 day
    // range, so a few days off is "close", but >15 days is a real miscalc.
    if (abs < 2) return "exact";
    if (abs < 5) return "close";
    if (abs < 15) return "off";
    return "way_off";
  }
  if (abs < 0.5) return "exact";
  if (abs < 2) return "close";
  if (abs < 5) return "off";
  return "way_off";
}

// Semantic status colors backed by MD3 tokens in index.css (light + dark values
// live on the token, so no per-site dark: pairs are needed).
export const STATUS_COLORS = {
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
};

export const STATUS_CHIP_COLORS = {
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
};

// Single source for the score-chip ternary previously copy-pasted across
// QuestionCard, LLMFeedback, LearnExercise, ConceptCard, and LeverCard.
// `warnAt` is the lower bound of the warning band (LLM scores use 3, self-scores 2).
export function getScoreChipClass(score, { warnAt = 3 } = {}) {
  if (score >= 4) return STATUS_CHIP_COLORS.success;
  if (score >= warnAt) return STATUS_CHIP_COLORS.warning;
  return STATUS_CHIP_COLORS.error;
}

// "off" sits between warning and error; orange has no semantic token, so it
// stays on the raw palette deliberately.
export const BAND_COLORS = {
  exact: STATUS_COLORS.success,
  close: STATUS_COLORS.warning,
  off: "text-orange-600 dark:text-orange-400",
  way_off: STATUS_COLORS.error,
};

export const BAND_CHIP_COLORS = {
  exact: STATUS_CHIP_COLORS.success,
  close: STATUS_CHIP_COLORS.warning,
  off: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200",
  way_off: STATUS_CHIP_COLORS.error,
};

export const BAND_LABELS = {
  exact: "Exact",
  close: "Close",
  off: "Off",
  way_off: "Way Off",
};

export function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
