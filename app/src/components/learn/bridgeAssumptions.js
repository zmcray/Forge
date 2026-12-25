import { formatCurrency, formatMultiple, formatPercent } from "../../utils/format";

/** The four levers of the value bridge, in display order. */
export const ASSUMPTIONS = [
  { key: "revenueCAGR", label: "Revenue CAGR", format: (v) => formatPercent(v) },
  {
    key: "marginExpansion",
    label: "Margin Expansion",
    format: (v) => `${v >= 0 ? "+" : ""}${Math.round(v)} bps`,
  },
  {
    key: "multipleExpansion",
    label: "Multiple Expansion",
    format: (v) => formatMultiple(v, { decimals: 2, signed: true }),
  },
  { key: "debtPaydown", label: "Debt Paydown", format: (v) => formatCurrency(v) },
];
