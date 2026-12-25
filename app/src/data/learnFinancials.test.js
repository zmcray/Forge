// Recomputes the worked examples from companies.js and the stated deal terms,
// so a changed input, or a copy edit with a wrong number, fails here.
import { describe, expect, it } from "vitest";
import { COMPANIES } from "./companies";
import { CONCEPT_CARDS } from "./conceptCards";
import { LEARN_CONTENT } from "./learnContent";
import { PLAYBOOKS } from "./playbooks";
import { VALUE_LEVERS } from "./valueLevers";
import { BRIDGE_SCENARIOS } from "./valueBridge";
import { getExpected, gradeNumeric } from "../utils/expectedAnswer";

const company = (id) => COMPANIES.find((c) => c.id === id);
const summit = company("summit-hvac");
const coastal = company("coastal-foods");
const truenorth = company("truenorth-saas");
const vitality = company("vitality-vet");
const latest = (c, line) => c.incomeStatement[line][1];

const blocks = LEARN_CONTENT.flatMap((s) => s.subsections.flatMap((sub) => sub.blocks));
const block = (id) => {
  const found = blocks.find((b) => b.id === id);
  if (!found) throw new Error(`No Learn block "${id}"`);
  return found;
};
const allCopy = JSON.stringify([LEARN_CONTENT, CONCEPT_CARDS, VALUE_LEVERS, PLAYBOOKS, BRIDGE_SCENARIOS]);
const money = (n, digits = 1) => `$${n.toFixed(digits)}M`;

const INTEREST = 0.09;
const TAX = 0.25;
/** Cash left in a year for principal, after interest, taxes, capex, and working capital. */
const cashForPaydown = ({ ebitda, debt, da, capex, wc }) => {
  const interest = debt * INTEREST;
  return ebitda - interest - TAX * (ebitda - da - interest) - capex - wc;
};

describe("numeric Learn exercises", () => {
  const { ar, inventory, ap } = coastal.balanceSheet;
  const cogs = latest(coastal, "cogs");
  const dso = (ar / coastal.revenue) * 365;
  const dio = (inventory / cogs) * 365;
  const dpo = (ap / cogs) * 365;
  const summitDebt = 13.75;
  const keys = {
    "ex-2b-nwc-calc": ar + inventory - ap,
    "ex-2b-dso": dso,
    "ex-2b-dio": dio,
    "ex-2b-dpo": dpo,
    "ex-2b-ccc": dso + dio - dpo,
    "ex-4j-dscr": (summit.keyMetrics.adjustedEbitda - 1.5) / (summitDebt / 7 + summitDebt * INTEREST),
  };

  it("covers every numeric exercise", () => {
    const numeric = blocks.filter((b) => b.inputMode === "quantitative").map((b) => b.id);
    expect(numeric.sort()).toEqual(Object.keys(keys).sort());
  });

  it.each(Object.entries(keys))("%s grades the recomputed answer exact", (id, value) => {
    expect(gradeNumeric(value, getExpected(block(id))).band).toBe("exact");
  });
});

describe("Summit SG&A drill-down", () => {
  const breakdown = blocks.find((b) => b.sgaBreakdown)?.sgaBreakdown;
  const total = latest(summit, "sgaExpense") + latest(summit, "ownerComp");

  it("shows one SG&A total everywhere, equal to the company record", () => {
    expect(total).toBeCloseTo(7.3, 5);
    expect(allCopy).not.toMatch(/\$8\.1M/);
  });

  it("itemizes to that total", () => {
    expect(breakdown).toBeDefined();
    const sum = breakdown.reduce((acc, item) => acc + parseFloat(item.value.replace("$", "")), 0);
    expect(sum).toBeCloseTo(total, 5);
  });
});

describe("Summit add-backs", () => {
  it("adds only the $1.75M excess on top of the clean $5.5M", () => {
    const excess = latest(summit, "ownerComp") - 0.25;
    expect(excess).toBeCloseTo(1.75, 5);
    expect(summit.keyMetrics.adjustedEbitda + excess).toBeCloseTo(7.25, 5);
    expect(allCopy).toContain("$7.25M");
  });
});

describe("TrueNorth LBO", () => {
  const entryEbitda = truenorth.keyMetrics.adjustedEbitda;
  const ev = entryEbitda * 8;
  const debt = entryEbitda * 3;
  const equity = ev - debt;
  const exitEbitda = entryEbitda * 1.2 ** 4;
  const { da, capex, changeWc } = truenorth.cashFlow;
  const year = (ebitda, growth) =>
    cashForPaydown({ ebitda, debt, da, capex: -capex * (1 + growth), wc: growth ? 0.55 : 0 });

  it("carries the entry, exit, and MOIC through", () => {
    const exitEv = exitEbitda * 10;
    const exitEquity = exitEv - (debt - 4);
    expect([ev, debt, equity]).toEqual([24, 9, 15]);
    expect(block("ex-4b-exit-ev").resultValue).toBe(money(exitEv));
    expect(allCopy).toContain(money(exitEquity));
    expect((exitEquity / equity).toFixed(1)).toBe("3.8");
    expect((exitEquity / 16.1).toFixed(1)).toBe("3.6");
  });

  it("can fund $1M a year of paydown, with and without growth", () => {
    const table = blocks.find((b) => b.headers?.[0]?.startsWith("Cash check"));
    const shown = table.rows.at(-1).slice(1).map(Number);
    const computed = [year(entryEbitda * 1.2, 0.2), year(entryEbitda, 0)];
    computed.forEach((cash, i) => {
      expect(cash).toBeGreaterThanOrEqual(1);
      expect(cash).toBeCloseTo(shown[i], 1);
    });
    for (const column of [1, 2]) {
      const lines = table.rows.slice(0, -1).reduce((sum, row) => sum + Number(row[column]), 0);
      expect(lines).toBeCloseTo(shown[column - 1], 1);
    }
    expect(changeWc).toBeLessThan(0);
  });

  it("keeps the bear case at 1.1x: no growth, 7x exit", () => {
    expect(((entryEbitda * 7 - (debt - 4)) / equity).toFixed(1)).toBe("1.1");
  });
});

describe("Vitality LBO", () => {
  const entryEbitda = vitality.keyMetrics.adjustedEbitda;
  const debt = entryEbitda * 3;
  const equity = entryEbitda * 7 - debt;

  it("returns 4.4x and can fund its $1.0M paydown", () => {
    const exitEquity = entryEbitda * 1.2 ** 4 * 9 - (debt - 4);
    expect((exitEquity / equity).toFixed(1)).toBe("4.4");
    const cash = cashForPaydown({
      ebitda: entryEbitda * 1.2, debt, da: vitality.cashFlow.da, capex: -vitality.cashFlow.capex * 1.2, wc: 0.1,
    });
    expect(cash).toBeGreaterThan(0.95);
  });
});

describe("Coastal", () => {
  const qoeEbitda = coastal.keyMetrics.adjustedEbitda - latest(coastal, "otherIncome");

  it("is valued off the $3.0M the QoE lesson proves", () => {
    expect(qoeEbitda).toBeCloseTo(3.0, 5);
    const improved = qoeEbitda + coastal.revenue * 0.02;
    expect(improved).toBeCloseTo(3.96, 1);
    expect(improved * 5).toBeCloseTo(19.8, 1);
  });

  it("measures the closing true-up against the operating NWC peg", () => {
    const peg = getExpected(block("ex-2b-nwc-calc")).value;
    const { inventory, ap } = coastal.balanceSheet;
    expect(7.5 + inventory - ap - peg).toBeCloseTo(0.7, 5);
  });
});

describe("Summit capital stack", () => {
  const available = summit.keyMetrics.adjustedEbitda - 1.5;
  const service = (senior, sellerNote, noteRate = 0.08) => senior / 7 + senior * INTEREST + sellerNote * noteRate;

  it("clears a 1.25x covenant including the seller note", () => {
    expect(available / service(11, 5.5)).toBeGreaterThanOrEqual(1.25);
    expect((available / service(11, 5.5)).toFixed(2)).toBe("1.33");
    expect(allCopy).toContain("$11.0M");
  });

  it("shows why any note on top of 2.5x senior breaches", () => {
    expect(available / service(13.75, 2.75)).toBeLessThan(1.25);
  });
});

describe("cash conversion on adjusted EBITDA", () => {
  it.each([["meridian-fulfillment", 15], ["truenorth-saas", 50], ["apex-logistics", 20]])("%s is %i%%", (id, pct) => {
    const c = company(id);
    const { netIncome, da, changeWc, capex } = c.cashFlow;
    expect(Math.round(((netIncome + da + changeWc + capex) / c.keyMetrics.adjustedEbitda) * 100)).toBe(pct);
  });
});

describe("playbook exit math", () => {
  const range = (text) => text.replace(/[^\d.-]/g, "").split("-").map(Number);

  it.each(PLAYBOOKS.map((p) => [p.id, p]))("%s final EBITDA uplift = exit revenue x margin less entry", (_id, playbook) => {
    const c = company(playbook.companyId);
    const entry = c.id === "coastal-foods" ? 3.0 : c.keyMetrics.adjustedEbitda;
    const revenue = range(playbook.exitTargets.revenue);
    const margin = range(playbook.exitTargets.adjustedEbitdaMargin);
    const shown = range(playbook.timeline["months-19-36"].expectedValueCreation.ebitdaDollars);
    revenue.forEach((rev, i) => {
      expect(Math.abs((rev * margin[i]) / 100 - entry - shown[i])).toBeLessThanOrEqual(0.06);
    });
  });

  it.each(PLAYBOOKS.map((p) => [p.id, p]))("%s never plans for a margin below today's", (_id, playbook) => {
    const today = playbook.companyId === "coastal-foods" ? 6.2 : company(playbook.companyId).keyMetrics.adjustedEbitdaMargin;
    expect(range(playbook.exitTargets.adjustedEbitdaMargin)[1]).toBeGreaterThan(today);
  });
});

describe("one convention per topic", () => {
  it.each([
    ["the old 8.1% SG&A net income", /\$2\.3M net income/i],
    ["a 25% concentration red flag", /(above|over|under) 25%/i],
    ["dental exits at 10-14x or 8-10x", /\b(10-14x|8-10x)\b/],
    ["the pre-fix LBO exit equity", /\$47\.0M/],
    ["ESG spend in the millions", /\$5-8M/],
  ])("no copy still carries %s", (_label, stale) => {
    expect(allCopy).not.toMatch(stale);
  });
});

describe("recheck figures", () => {
  const answer = (id) =>
    COMPANIES.flatMap((c) => c.questions).find((q) => q.id === id).answer;

  it("prices Summit's 2.5x coverage at $3.20M of service and 1.249x", () => {
    const debtService = 13.75 / 7 + 13.75 * INTEREST;
    expect(debtService.toFixed(2)).toBe("3.20");
    expect((4 / debtService).toFixed(3)).toBe("1.249");
    expect(allCopy).toContain("$4.0M / $3.20M");
    expect(allCopy).not.toContain("$3.21M");
  });

  it("values TrueNorth at 8-12x EBITDA, well under 5x ARR", () => {
    const ebitda = truenorth.keyMetrics.adjustedEbitda;
    expect(answer("truenorth-saas-q3")).toContain(`$${8 * ebitda}-${12 * ebitda}M`);
    expect(Math.round(65.5 / ebitda)).toBe(22);
  });

  it("restates Coastal's exit on the QoE base", () => {
    const uplift = coastal.revenue * 0.02;
    const range = `$${(3 * 5).toFixed(1)}M to $${((3 + uplift) * 5).toFixed(1)}M`;
    expect(answer("coastal-foods-q3")).toContain(range);
  });
});
