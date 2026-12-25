import { describe, it, expect } from "vitest";
import { COMPANIES } from "./companies";
import { buildAddBackCase, supportedEbitda } from "./addBackCases";
import { gradeSchedule } from "../utils/addBackMath";

const cases = COMPANIES.map((company) => ({ company, schedule: buildAddBackCase(company) }));
const allItems = cases.flatMap(({ company, schedule }) =>
  schedule.items.map((item) => ({ company, item, name: `${company.id} ${item.id}` })),
);
const last = (values) => values[values.length - 1];
const find = (companyId, itemId) =>
  cases.find((c) => c.company.id === companyId).schedule.items.find((i) => i.id === itemId);

/** The ruling that the answer key itself would enter. */
const keyRulings = (items) =>
  Object.fromEntries(items.map((i) => [i.id, { ruling: i.ruling, amount: i.ruling === "resize" ? Math.abs(i.supported) : null }]));

describe("every schedule", () => {
  it.each(cases)("$company.id has 5 to 7 items, mixed rulings and a missing deduction", ({ schedule }) => {
    const { items } = schedule;
    expect(items.length).toBeGreaterThanOrEqual(5);
    expect(items.length).toBeLessThanOrEqual(7);
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    const listed = items.filter((i) => !i.offSchedule);
    expect(new Set(listed.map((i) => i.ruling)).size).toBeGreaterThanOrEqual(2);
    // Two unlisted items each time, so their presence does not give the answer away.
    const unlisted = items.filter((i) => i.offSchedule);
    expect(unlisted).toHaveLength(2);
    expect(unlisted.some((i) => i.supported < 0)).toBe(true);
  });

  it.each(cases)("$company.id includes every add-back the case has, at its own amount", ({ company, schedule }) => {
    const wanted = Object.entries(company.incomeStatement.addBacks).filter(([, amount]) => amount > 0);
    for (const [key, amount] of wanted) {
      expect(schedule.items.filter((i) => i.addBack === key).map((i) => i.claimed), key).toEqual([amount]);
    }
    expect(schedule.items.filter((i) => i.addBack)).toHaveLength(wanted.length);
  });

  it.each(cases)("$company.id grades its own answer key 5 and blanket answers 1", ({ schedule }) => {
    const { items, reported } = schedule;
    const key = gradeSchedule(schedule, keyRulings(items));
    expect(key).toMatchObject({ score: 5, over: 0, under: 0 });
    expect(key.supported).toBeCloseTo(items.reduce((t, i) => t + i.supported, reported), 6);
    expect(key.yours).toBeCloseTo(key.supported, 6);
    expect(key.seller).toBeGreaterThan(key.supported);
    const blanket = (ruling) =>
      Object.fromEntries(items.map((i) => [i.id, { ruling: i.offSchedule ? "accept" : ruling }]));
    expect(gradeSchedule(schedule, blanket("accept")).score).toBe(1);
    expect(gradeSchedule(schedule, blanket("reject")).score).toBe(1);
  });
});

describe("every item", () => {
  it.each(allItems)("$name has a ruling that matches its amounts", ({ item }) => {
    const { claimed, supported, ruling, range } = item;
    if (ruling === "accept") expect(supported).toBe(claimed);
    if (ruling === "reject") expect([supported, item.offSchedule]).toEqual([0, undefined]);
    if (ruling === "resize" && item.offSchedule) expect(supported).toBeLessThan(0);
    if (ruling === "resize" && !item.offSchedule) {
      expect(supported).toBeGreaterThan(0);
      expect(supported).toBeLessThan(claimed);
    }
    if (item.offSchedule) expect(claimed).toBe(0);
    else expect(claimed).toBeGreaterThan(0);
    if (range) {
      expect(range[0]).toBeLessThanOrEqual(supported);
      expect(range[1]).toBeGreaterThanOrEqual(supported);
      expect(range).not.toContain(claimed);
    }
  });

  it.each(allItems)("$name fits inside the lines it sits in", ({ company, item }) => {
    const capacity = item.lines.reduce((t, line) => t + last(company.incomeStatement[line]), 0);
    expect(Math.max(item.claimed, Math.abs(item.supported))).toBeLessThanOrEqual(capacity);
  });

  it.each(allItems)("$name has evidence whose figures add up", ({ item }) => {
    expect(item.evidence.length).toBeGreaterThanOrEqual(2);
    expect(item.evidence.length).toBeLessThanOrEqual(3);
    for (const { source, text, rows, sumTo, equals, total } of item.evidence) {
      expect(source).toBeTruthy();
      expect(Boolean(text) || rows.length > 0).toBe(true);
      if (!rows) continue;
      const target = sumTo ? item[sumTo] : equals;
      if (target === undefined) expect(total).toBeTruthy();
      else expect(rows.reduce((t, [, k]) => t + k, 0) / 1000).toBeCloseTo(target, 6);
    }
  });

  it.each(allItems)("$name explains itself in two sentences and one lesson", ({ item }) => {
    const sentences = item.reason.replace(/(\d)\.(\d)/g, "$1$2").match(/[.!?](\s|$)/g);
    expect(sentences).toHaveLength(2);
    expect(item.lesson).toBeTruthy();
    expect(JSON.stringify(item)).not.toMatch(/\u2014|\u2013|undefined|NaN/);
  });
});

it("both ends of every range, typed as shown, count as right", () => {
  for (const { schedule } of cases) {
    for (const item of schedule.items.filter((i) => i.range)) {
      for (const end of item.range) {
        const typed = Number(Math.abs(end).toFixed(3));
        const { rows } = gradeSchedule(schedule, { [item.id]: { ruling: "resize", amount: typed } });
        expect(rows.find((row) => row.item === item).verdict, `${item.id} ${typed}`).toBe("right");
      }
    }
  }
});

it("SG&A add-backs together leave room in SG&A", () => {
  for (const { company, schedule } of cases) {
    const claimed = schedule.items
      .filter((i) => i.lines.length === 1 && i.lines[0] === "sgaExpense")
      .reduce((t, i) => t + i.claimed, 0);
    expect(claimed, company.id).toBeLessThan(last(company.incomeStatement.sgaExpense) / 2);
  }
});

it("item length and position do not give the ruling away", () => {
  const listed = allItems.map(({ item }) => item).filter((i) => !i.offSchedule);
  const averageEvidence = (ruling) => {
    const matches = listed.filter((i) => i.ruling === ruling);
    return matches.reduce((t, i) => t + JSON.stringify(i.evidence).length, 0) / matches.length;
  };
  expect(averageEvidence("accept")).toBeGreaterThan(averageEvidence("reject") * 0.8);
  const first = cases.map(({ schedule }) => schedule.items[0].ruling);
  expect(new Set(first).size).toBe(3);
  // Written-for-this-exercise items include some a buyer should accept.
  expect(listed.some((i) => !i.addBack && i.ruling === "accept")).toBe(true);
  expect(listed.some((i) => i.addBack && i.ruling !== "accept")).toBe(true);
});

describe("agreement with the practice case answers", () => {
  const answer = (companyId, questionId) =>
    cases.find((c) => c.company.id === companyId).company.questions.find((q) => q.id === questionId).expected.value;
  const supportedOf = (companyId, ids) => {
    const { reported } = cases.find((c) => c.company.id === companyId).schedule;
    return ids.reduce((t, id) => t + find(companyId, id).supported, reported);
  };

  it("Summit: owner pay, perks, legal and rent reach the fully normalized figure", () => {
    expect(supportedOf("summit-hvac", ["owner-comp", "owner-perks", "one-time", "rent"]))
      .toBeCloseTo(answer("summit-hvac", "summit-hvac-q2"), 6);
  });

  it("Coastal: case add-backs less other income is the $3.0M in the case", () => {
    expect(supportedOf("coastal-foods", ["owner-perks", "one-time", "other-income"])).toBeCloseTo(3.0, 6);
  });

  it("BrightSmile: perks only, with deal costs disallowed", () => {
    expect(supportedOf("bright-dental", ["owner-perks", "one-time"]))
      .toBeCloseTo(answer("bright-dental", "bright-dental-q2"), 6);
    expect(supportedOf("bright-dental", ["owner-perks", "one-time", "other-income"])).toBeCloseTo(1.6, 6);
  });

  it("Apex: case add-backs less other income is the $3.85M in the case", () => {
    expect(supportedOf("apex-logistics", ["owner-perks", "one-time", "other-income"])).toBeCloseTo(3.85, 6);
  });

  it("TrueNorth: expensed development gives the case's cash EBITDA", () => {
    expect(supportedOf("truenorth-saas", ["software-development"]))
      .toBeCloseTo(answer("truenorth-saas", "truenorth-saas-q2"), 6);
  });

  it("Ironclad: the case add-backs reach adjusted EBITDA with owner pay left alone", () => {
    expect(supportedOf("ironclad-construction", ["owner-perks", "one-time", "rent", "owner-comp"]))
      .toBeCloseTo(answer("ironclad-construction", "ironclad-construction-q2"), 6);
  });

  it("Vitality: perks and a resized salary land in the underwritten range", () => {
    expect(supportedOf("vitality-vet", ["owner-perks", "one-time", "owner-comp"]))
      .toBeCloseTo(answer("vitality-vet", "vitality-vet-q2"), 6);
  });
});

describe("where a buyer has room to negotiate", () => {
  const scheduleOf = (id) => cases.find((c) => c.company.id === id).schedule;
  const withRuling = (id, itemId, entry) => {
    const { items } = scheduleOf(id);
    return gradeSchedule(scheduleOf(id), { ...keyRulings(items), [itemId]: entry });
  };

  it("Summit: following the memo and leaving owner pay out still scores 5", () => {
    expect(withRuling("summit-hvac", "owner-comp", { ruling: "reject" })).toMatchObject({ score: 5, under: 0 });
    // Double-counting the perks is still wrong.
    expect(withRuling("summit-hvac", "owner-comp", { ruling: "accept" }).over).toBeCloseTo(0.4, 6);
    const { low, point, high } = supportedEbitda(COMPANIES.find((c) => c.id === "summit-hvac"));
    expect([low, point, high]).toEqual([5.25, 7.01, 7.07]);
  });

  it.each([["bright-dental", 0.25], ["vitality-vet", 0.15]])("%s: up to half of the deal costs is fair", (id, half) => {
    expect(find(id, "one-time").range).toEqual([0, half]);
    expect(withRuling(id, "one-time", { ruling: "resize", amount: half }).over).toBe(0);
    expect(withRuling(id, "one-time", { ruling: "resize", amount: half + 0.05 }).over).toBeGreaterThan(0);
  });

  it("Vitality: three or four future clinics cost what the reason says", () => {
    expect(find("vitality-vet", "one-time").claimed / 3).toBeCloseTo(0.1, 6);
  });
});

describe("arithmetic stated in words", () => {
  it.each([
    ["summit-hvac", "rent", (40000 * (14 - 9)) / 1e6],
    ["summit-hvac", "hospital-contract", 1.5 * 0.3, "claimed"],
    ["summit-hvac", "technician-pay", (-0.32 * 9) / 12],
    ["coastal-foods", "supplier-savings", 0.32 - 0.08],
    ["coastal-foods", "supplier-savings", 0.32 + 0.28, "claimed"],
    ["precision-manufacturing", "rent", (30000 * (13 - 8)) / 1e6],
    ["precision-manufacturing", "new-machine", 0.6 / 2],
    ["precision-manufacturing", "open-positions", -(0.135 + 0.085 + 0.08)],
    ["precision-manufacturing", "owner-replacement", 0.7 - 0.41 - 0.46],
    ["bright-dental", "oakmont", 0.3 / 2],
    ["bright-dental", "agency-staff", 6 * 0.04, "claimed"],
    ["bright-dental", "agency-staff", 4 * 0.04],
    ["apex-logistics", "accident-costs", 0.5 - (0.17 + 0.19 + 0.175 + 0.185) / 4],
    ["truenorth-saas", "support-move", ((0.9 - 0.5) * 9) / 12],
    ["truenorth-saas", "recruiting", 0.35 - 0.13],
    ["ironclad-construction", "rent", (25000 * (15 - 9)) / 1e6],
    ["vitality-vet", "flagship-rent", -(12000 * (24 - 14)) / 1e6],
    ["meridian-fulfillment", "one-time", 0.35 - 0.14],
    ["meridian-fulfillment", "duplicate-rent", 0.05 * 6],
    ["meridian-fulfillment", "automation", 0.24 * 2.5, "claimed"],
    ["meridian-fulfillment", "texas-lease", -(120000 * (8.25 - 6)) / 1e6],
  ])("%s %s", (companyId, itemId, expected, field = "supported") => {
    expect(find(companyId, itemId)[field]).toBeCloseTo(expected, 6);
  });

  it("Coastal's freight claim is the move back to the 2022 share of sales", () => {
    const revenue = last(COMPANIES.find((c) => c.id === "coastal-foods").incomeStatement.revenue);
    expect(find("coastal-foods", "freight").claimed).toBeCloseTo(revenue * (0.064 - 0.054), 1);
  });
});

it("returns null for a company without a schedule", () => {
  expect(buildAddBackCase({ id: "generated-1" })).toBeNull();
  expect(buildAddBackCase(undefined)).toBeNull();
});
