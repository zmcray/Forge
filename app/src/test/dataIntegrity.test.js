import { describe, it, expect } from "vitest";
import { LEARN_CONTENT } from "../data/learnContent";
import { COMPARISONS } from "../data/comparisons";
import { COMPANIES } from "../data/companies";
import { VALUE_LEVERS, LEVER_CATEGORIES } from "../data/valueLevers";
import { BRIDGE_SCENARIOS } from "../data/valueBridge";
import { PLAYBOOKS } from "../data/playbooks";
import { calculateBridge, applyAssumptions } from "../utils/bridgeMath";
import { resolveDataPath } from "../utils/resolveDataPath";

const VALID_CATEGORIES = ["revenue", "margin", "organizational", "technology", "strategic"];

describe("Data Integrity", () => {
  describe("Concept card company references", () => {
    const section4 = LEARN_CONTENT.find((s) => s.id === "s4");

    it("Section 4 (Key Concepts) exists", () => {
      expect(section4).toBeDefined();
    });

    it("has 10 subsections", () => {
      expect(section4.subsections).toHaveLength(10);
    });

    it("every companyData block references a valid company", () => {
      for (const sub of section4.subsections) {
        for (const block of sub.blocks) {
          if (block.type === "companyData") {
            const company = COMPANIES.find((c) => c.id === block.companyId);
            expect(company, `companyId "${block.companyId}" in subsection "${sub.id}" not found in COMPANIES`).toBeDefined();
          }
        }
      }
    });

    it("every exercise has a unique id", () => {
      const ids = new Set();
      for (const sub of section4.subsections) {
        for (const block of sub.blocks) {
          if (block.type === "exercise") {
            expect(ids.has(block.id), `Duplicate exercise id: ${block.id}`).toBe(false);
            ids.add(block.id);
          }
        }
      }
    });

    it("every notes block has a unique id", () => {
      const ids = new Set();
      for (const sub of section4.subsections) {
        for (const block of sub.blocks) {
          if (block.type === "notes") {
            expect(ids.has(block.id), `Duplicate notes id: ${block.id}`).toBe(false);
            ids.add(block.id);
          }
        }
      }
    });
  });

  describe("Company difficulty field", () => {
    it("every company has a difficulty field with value 1, 2, or 3", () => {
      for (const company of COMPANIES) {
        expect([1, 2, 3]).toContain(company.difficulty);
      }
    });

    it("at least one company per difficulty level exists", () => {
      const levels = new Set(COMPANIES.map((c) => c.difficulty));
      expect(levels.has(1)).toBe(true);
      expect(levels.has(2)).toBe(true);
      expect(levels.has(3)).toBe(true);
    });
  });

  describe("Comparisons data", () => {
    it("has 4 comparisons", () => {
      expect(COMPARISONS).toHaveLength(4);
    });

    it("every comparison has a unique id", () => {
      const ids = COMPARISONS.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("every companyId in comparisons exists in COMPANIES", () => {
      for (const comp of COMPARISONS) {
        for (const companyId of comp.companies) {
          const company = COMPANIES.find((c) => c.id === companyId);
          expect(company, `companyId "${companyId}" in comparison "${comp.id}" not found`).toBeDefined();
        }
      }
    });

    it("every dataPoints path resolves to a defined value for each company", () => {
      for (const comp of COMPARISONS) {
        for (const companyId of comp.companies) {
          const company = COMPANIES.find((c) => c.id === companyId);
          for (const dp of comp.dataPoints) {
            const value = resolveDataPath(company, dp.path);
            expect(value, `Path "${dp.path}" for company "${companyId}" in comparison "${comp.id}" resolved to undefined`).toBeDefined();
          }
        }
      }
    });

    it("every comparison has at least one analysis prompt", () => {
      for (const comp of COMPARISONS) {
        expect(comp.analysisPrompts.length).toBeGreaterThan(0);
      }
    });

    it("every comparison has a key insight", () => {
      for (const comp of COMPARISONS) {
        expect(comp.keyInsight).toBeTruthy();
      }
    });
  });

  describe("resolveDataPath utility", () => {
    const summit = COMPANIES.find((c) => c.id === "summit-hvac");

    it("resolves top-level fields", () => {
      expect(resolveDataPath(summit, "revenue")).toBe(32.5);
    });

    it("resolves nested fields", () => {
      expect(resolveDataPath(summit, "keyMetrics.customerConcentration")).toBe(12);
    });

    it("resolves array fields", () => {
      expect(resolveDataPath(summit, "incomeStatement.revenue")).toEqual([28.1, 32.5]);
    });

    it("returns undefined for non-existent paths", () => {
      expect(resolveDataPath(summit, "nonExistent.path")).toBeUndefined();
    });

    it("returns undefined for null company", () => {
      expect(resolveDataPath(null, "revenue")).toBeUndefined();
    });

    it("blocks __proto__ traversal", () => {
      expect(resolveDataPath(summit, "__proto__.polluted")).toBeUndefined();
    });

    it("blocks constructor traversal", () => {
      expect(resolveDataPath(summit, "constructor.prototype")).toBeUndefined();
    });

    it("blocks prototype traversal", () => {
      expect(resolveDataPath(summit, "prototype")).toBeUndefined();
    });
  });

  describe("EBITDA reconciliation", () => {
    it("every company EBITDA matches Net Income + D + A + I", () => {
      for (const company of COMPANIES) {
        const is = company.incomeStatement;
        const latestIdx = is.years.length - 1;
        const computed =
          is.netIncome[latestIdx] +
          is.depreciation[latestIdx] +
          is.amortization[latestIdx] +
          is.interestExpense[latestIdx];
        expect(
          Math.abs(computed - company.keyMetrics.ebitda),
          `${company.name}: computed EBITDA ${computed.toFixed(2)} does not match reported ${company.keyMetrics.ebitda}`
        ).toBeLessThan(0.05);
      }
    });

    it("every company income statement foots to net income", () => {
      for (const company of COMPANIES) {
        const is = company.incomeStatement;
        for (let i = 0; i < is.years.length; i++) {
          const footed =
            is.grossProfit[i] -
            is.sgaExpense[i] -
            is.ownerComp[i] -
            is.depreciation[i] -
            is.amortization[i] -
            is.interestExpense[i] +
            is.otherIncome[i];
          expect(
            Math.abs(footed - is.netIncome[i]),
            `${company.name} ${is.years[i]}: footed net income ${footed.toFixed(2)} does not match reported ${is.netIncome[i]}`
          ).toBeLessThan(0.05);
        }
      }
    });

    it("every company cash flow netIncome and da mirror the latest income statement", () => {
      for (const company of COMPANIES) {
        const is = company.incomeStatement;
        const latestIdx = is.years.length - 1;
        expect(
          Math.abs(company.cashFlow.netIncome - is.netIncome[latestIdx]),
          `${company.name}: cashFlow.netIncome ${company.cashFlow.netIncome} does not match income statement ${is.netIncome[latestIdx]}`
        ).toBeLessThan(0.05);
        expect(
          Math.abs(company.cashFlow.da - (is.depreciation[latestIdx] + is.amortization[latestIdx])),
          `${company.name}: cashFlow.da ${company.cashFlow.da} does not match D+A ${(is.depreciation[latestIdx] + is.amortization[latestIdx]).toFixed(2)}`
        ).toBeLessThan(0.05);
      }
    });

    it("Ironclad adjusted EBITDA matches EBITDA + add-backs", () => {
      const ironclad = COMPANIES.find((c) => c.id === "ironclad-construction");
      const addBacks = ironclad.incomeStatement.addBacks;
      const totalAddBacks =
        addBacks.ownerPerks + addBacks.oneTimeExpenses + addBacks.aboveMarketRent;
      const computed = ironclad.keyMetrics.ebitda + totalAddBacks;
      expect(
        Math.abs(computed - ironclad.keyMetrics.adjustedEbitda),
        `Ironclad: computed adjusted EBITDA ${computed.toFixed(2)} does not match reported ${ironclad.keyMetrics.adjustedEbitda}`
      ).toBeLessThan(0.1);
    });

    it("every company adjusted EBITDA equals EBITDA + add-backs", () => {
      for (const company of COMPANIES) {
        const addBacks = company.incomeStatement.addBacks;
        const totalAddBacks =
          addBacks.ownerPerks + addBacks.oneTimeExpenses + addBacks.aboveMarketRent;
        const computed = company.keyMetrics.ebitda + totalAddBacks;
        expect(
          Math.abs(computed - company.keyMetrics.adjustedEbitda),
          `${company.name}: computed adjusted EBITDA ${computed.toFixed(2)} does not match reported ${company.keyMetrics.adjustedEbitda}`
        ).toBeLessThan(0.1);
      }
    });
  });

  describe("Value Creation Levers", () => {
    it("has exactly 15 levers", () => {
      expect(VALUE_LEVERS).toHaveLength(15);
    });

    it("every lever has a unique id", () => {
      const ids = new Set();
      for (const lever of VALUE_LEVERS) {
        expect(ids.has(lever.id), `Duplicate lever id: ${lever.id}`).toBe(false);
        ids.add(lever.id);
      }
    });

    it("every lever has a valid category", () => {
      for (const lever of VALUE_LEVERS) {
        expect(
          VALID_CATEGORIES,
          `Lever "${lever.id}" has invalid category "${lever.category}"`
        ).toContain(lever.category);
      }
    });

    it("every lever has exactly 2 company examples", () => {
      for (const lever of VALUE_LEVERS) {
        expect(
          lever.companyExamples,
          `Lever "${lever.id}" must have 2 companyExamples`
        ).toHaveLength(2);
      }
    });

    it("every company example references a canonical company id", () => {
      for (const lever of VALUE_LEVERS) {
        for (const example of lever.companyExamples) {
          const company = COMPANIES.find((c) => c.id === example.companyId);
          expect(
            company,
            `Lever "${lever.id}" references unknown companyId "${example.companyId}"`
          ).toBeDefined();
        }
      }
    });

    it("every dataPoints path resolves to a defined value", () => {
      for (const lever of VALUE_LEVERS) {
        for (const example of lever.companyExamples) {
          const company = COMPANIES.find((c) => c.id === example.companyId);
          for (const dp of example.dataPoints) {
            const value = resolveDataPath(company, dp.path);
            expect(
              value,
              `Lever "${lever.id}" -> "${example.companyId}" path "${dp.path}" did not resolve`
            ).toBeDefined();
          }
        }
      }
    });

    it("every exercise has non-empty acceptance criteria", () => {
      for (const lever of VALUE_LEVERS) {
        expect(lever.exercise, `Lever "${lever.id}" missing exercise`).toBeDefined();
        expect(
          Array.isArray(lever.exercise.acceptanceCriteria) && lever.exercise.acceptanceCriteria.length > 0,
          `Lever "${lever.id}" must have non-empty acceptanceCriteria`
        ).toBe(true);
      }
    });

    it("LEVER_CATEGORIES covers all four categories", () => {
      for (const cat of VALID_CATEGORIES) {
        expect(LEVER_CATEGORIES[cat]).toBeDefined();
      }
    });

    const QUANT_LEVER_IDS = [
      "pricing-optimization",
      "cross-sell-upsell",
      "procurement",
      "labor-optimization",
      "automation",
      "facility-optimization",
      "working-capital",
      "buy-and-build",
    ];

    it("the 8 designated levers carry a well-formed quantExercise", () => {
      for (const id of QUANT_LEVER_IDS) {
        const lever = VALUE_LEVERS.find((l) => l.id === id);
        expect(lever, `Lever "${id}" not found`).toBeDefined();
        const qe = lever.quantExercise;
        expect(qe, `Lever "${id}" missing quantExercise`).toBeDefined();
        expect(typeof qe.prompt === "string" && qe.prompt.length > 0).toBe(true);
        expect(Number.isFinite(qe.expected.value), `Lever "${id}" needs an expected value`).toBe(true);
        expect(qe.expected.bands.exact > 0, `Lever "${id}" exact band must be positive`).toBe(true);
        expect(["$M", "%", "x", "days"], `Lever "${id}" invalid unit`).toContain(qe.expected.unit);
        expect(typeof qe.solution === "string" && qe.solution.length > 0).toBe(true);
      }
    });

    it("levers without a quantExercise do not carry a partial one", () => {
      for (const lever of VALUE_LEVERS) {
        if (QUANT_LEVER_IDS.includes(lever.id)) continue;
        expect(
          lever.quantExercise,
          `Lever "${lever.id}" unexpectedly has a quantExercise`
        ).toBeUndefined();
      }
    });

    it("quantExercise answers recompute from companies.js actuals within tolerance", () => {
      const byId = (id) => COMPANIES.find((c) => c.id === id);
      const lever = (id) => VALUE_LEVERS.find((l) => l.id === id);
      const summit = byId("summit-hvac");
      const coastal = byId("coastal-foods");
      const truenorth = byId("truenorth-saas");
      const meridian = byId("meridian-fulfillment");
      const precision = byId("precision-manufacturing");

      const cases = [
        // 3% price increase on Summit revenue, 100% flow-through onto adjusted EBITDA
        ["pricing-optimization", summit.keyMetrics.adjustedEbitda + summit.revenue * 0.03],
        // NRR 115% -> 125%: one incremental year of 10% expansion on TrueNorth ARR (92% of revenue)
        ["cross-sell-upsell", truenorth.revenue * (truenorth.keyMetrics.recurringRevenuePct / 100) * 0.10],
        // 1.5% GPO reduction on Coastal 2025 COGS, on adjusted EBITDA net of other income
        ["procurement", coastal.keyMetrics.adjustedEbitda - coastal.incomeStatement.otherIncome[1] + coastal.incomeStatement.cogs[1] * 0.015],
        // Meridian to $250K revenue/employee at flat revenue; $55K fully loaded cost per role removed
        ["labor-optimization", (meridian.keyMetrics.employeeCount - meridian.revenue / 0.25) * 0.055],
        // ERP modernization cuts Precision 2025 COGS by 5% at flat revenue
        ["automation", precision.incomeStatement.cogs[1] * 0.05],
        // 12% throughput unlock on Precision revenue flowing through at gross margin
        ["facility-optimization", precision.revenue * 0.12 * (precision.keyMetrics.grossMargin / 100)],
        // 10-day DSO improvement on Coastal revenue
        ["working-capital", (coastal.revenue / 365) * 10],
        // $2M add-on EBITDA re-rated from 5.5x to the 9x platform multiple
        ["buy-and-build", 2 * (9 - 5.5)],
      ];

      for (const [id, recomputed] of cases) {
        const qe = lever(id).quantExercise;
        expect(
          Math.abs(qe.expected.value - recomputed) <= qe.expected.bands.exact,
          `Lever "${id}": stored answer ${qe.expected.value} vs recomputed ${recomputed.toFixed(3)}`
        ).toBe(true);
      }
    });

    it("every companyExamples relatedQuestions entry resolves to a real question id", () => {
      for (const lever of VALUE_LEVERS) {
        for (const example of lever.companyExamples) {
          if (!example.relatedQuestions) continue;
          expect(Array.isArray(example.relatedQuestions)).toBe(true);
          expect(example.relatedQuestions.length).toBeGreaterThan(0);
          for (const rq of example.relatedQuestions) {
            const company = COMPANIES.find((c) => c.id === rq.companyId);
            expect(
              company,
              `Lever "${lever.id}" relatedQuestions references unknown companyId "${rq.companyId}"`
            ).toBeDefined();
            const question = company.questions.find((q) => q.id === rq.questionId);
            expect(
              question,
              `Lever "${lever.id}" relatedQuestions references unknown questionId "${rq.questionId}"`
            ).toBeDefined();
          }
        }
      }
    });

    it("every lever links at least one practice question across its examples", () => {
      for (const lever of VALUE_LEVERS) {
        const total = lever.companyExamples.reduce(
          (n, ex) => n + (ex.relatedQuestions?.length ?? 0),
          0
        );
        expect(total, `Lever "${lever.id}" has no relatedQuestions on any example`).toBeGreaterThan(0);
      }
    });
  });

  describe("Value Creation Bridge scenarios", () => {
    it("has exactly 7 scenarios", () => {
      expect(BRIDGE_SCENARIOS).toHaveLength(7);
    });

    it("every scenario has a unique id", () => {
      const ids = new Set();
      for (const s of BRIDGE_SCENARIOS) {
        expect(ids.has(s.id), `Duplicate scenario id: ${s.id}`).toBe(false);
        ids.add(s.id);
      }
    });

    it("every scenario references a canonical company id", () => {
      for (const s of BRIDGE_SCENARIOS) {
        const company = COMPANIES.find((c) => c.id === s.companyId);
        expect(
          company,
          `Scenario "${s.id}" references unknown companyId "${s.companyId}"`
        ).toBeDefined();
      }
    });

    it("entry enterprise value equals ebitda times multiple", () => {
      for (const s of BRIDGE_SCENARIOS) {
        const computed = s.entry.ebitda * s.entry.multiple;
        expect(
          Math.abs(s.entry.enterpriseValue - computed),
          `Scenario "${s.id}" entry: EV ${s.entry.enterpriseValue} does not match ebitda * multiple = ${computed}`
        ).toBeLessThan(0.01);
      }
    });

    it("exit enterprise value equals ebitda times multiple", () => {
      for (const s of BRIDGE_SCENARIOS) {
        const computed = s.exit.ebitda * s.exit.multiple;
        expect(
          Math.abs(s.exit.enterpriseValue - computed),
          `Scenario "${s.id}" exit: EV ${s.exit.enterpriseValue} does not match ebitda * multiple = ${computed}`
        ).toBeLessThan(0.01);
      }
    });

    it("bridge components sum to equity gain (conservation of value)", () => {
      for (const s of BRIDGE_SCENARIOS) {
        const bridge = calculateBridge(s.entry, s.exit, s.assumptions.holdPeriod);
        const equityGain = bridge.exitEquity - bridge.entryEquity;
        const componentSum = bridge.ebitdaGrowth + bridge.multipleExpansion + bridge.debtPaydown;
        expect(
          Math.abs(componentSum - equityGain),
          `Scenario "${s.id}": bridge components sum ${componentSum} does not match equity gain ${equityGain}`
        ).toBeLessThan(0.01);
      }
    });

    it("sliderRanges have valid min < max for every slider", () => {
      for (const s of BRIDGE_SCENARIOS) {
        for (const [key, range] of Object.entries(s.sliderRanges)) {
          expect(
            range.min < range.max,
            `Scenario "${s.id}" slider "${key}": min ${range.min} >= max ${range.max}`
          ).toBe(true);
          expect(
            range.step > 0,
            `Scenario "${s.id}" slider "${key}": step must be positive`
          ).toBe(true);
        }
      }
    });

    it("every scenario has relatedQuestions resolving to real question ids", () => {
      for (const s of BRIDGE_SCENARIOS) {
        expect(
          Array.isArray(s.relatedQuestions) && s.relatedQuestions.length > 0,
          `Scenario "${s.id}" must have a non-empty relatedQuestions array`
        ).toBe(true);
        for (const rq of s.relatedQuestions) {
          const company = COMPANIES.find((c) => c.id === rq.companyId);
          expect(
            company,
            `Scenario "${s.id}" relatedQuestions references unknown companyId "${rq.companyId}"`
          ).toBeDefined();
          const question = company.questions.find((q) => q.id === rq.questionId);
          expect(
            question,
            `Scenario "${s.id}" relatedQuestions references unknown questionId "${rq.questionId}"`
          ).toBeDefined();
        }
      }
    });

    it("scenario assumptions applied to entry produce a MOIC within tolerance of plan exit", () => {
      for (const s of BRIDGE_SCENARIOS) {
        const syntheticExit = applyAssumptions(s.entry, s.assumptions);
        const syntheticBridge = calculateBridge(s.entry, syntheticExit, s.assumptions.holdPeriod);
        const planBridge = calculateBridge(s.entry, s.exit, s.assumptions.holdPeriod);
        // Assumptions are rounded descriptions of the plan case, so they should
        // produce a MOIC within 10% of the plan MOIC (not exact due to rounding)
        const ratio = syntheticBridge.moic / planBridge.moic;
        expect(
          ratio > 0.85 && ratio < 1.15,
          `Scenario "${s.id}": assumption-derived MOIC ${syntheticBridge.moic.toFixed(2)} drifts too far from plan MOIC ${planBridge.moic.toFixed(2)}`
        ).toBe(true);
      }
    });
  });

  // ── PLAYBOOKS DATA INTEGRITY ────────────────────────────────────────────
  describe("Operating Playbooks data integrity", () => {
    const PHASE_KEYS = ["months-1-6", "months-7-18", "months-19-36"];
    const REQUIRED_INITIATIVE_FIELDS = [
      "id", "name", "leverId", "description", "owner",
      "timeline", "startCondition", "resources", "successMetrics", "dependencies",
    ];
    const leverIds = VALUE_LEVERS.map((l) => l.id);
    const companyIds = COMPANIES.map((c) => c.id);

    it("has exactly 9 playbooks", () => {
      expect(PLAYBOOKS).toHaveLength(9);
    });

    it("every playbook has a unique ID", () => {
      const ids = PLAYBOOKS.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("every playbook companyId resolves to a live company", () => {
      for (const p of PLAYBOOKS) {
        expect(
          companyIds.includes(p.companyId),
          `Playbook "${p.id}" references companyId "${p.companyId}" not found in COMPANIES`
        ).toBe(true);
      }
    });

    it("every playbook has exactly 3 phases", () => {
      for (const p of PLAYBOOKS) {
        const keys = Object.keys(p.timeline);
        expect(
          keys.length,
          `Playbook "${p.id}" has ${keys.length} phases, expected 3`
        ).toBe(3);
        for (const k of PHASE_KEYS) {
          expect(
            p.timeline[k],
            `Playbook "${p.id}" missing phase "${k}"`
          ).toBeDefined();
        }
      }
    });

    it("every phase has at least 2 initiatives", () => {
      for (const p of PLAYBOOKS) {
        for (const k of PHASE_KEYS) {
          const phase = p.timeline[k];
          expect(
            phase.initiatives.length >= 2,
            `Playbook "${p.id}" phase "${k}" has only ${phase.initiatives.length} initiatives (min 2)`
          ).toBe(true);
        }
      }
    });

    it("every initiative has all required fields", () => {
      for (const p of PLAYBOOKS) {
        for (const k of PHASE_KEYS) {
          for (const init of p.timeline[k].initiatives) {
            for (const field of REQUIRED_INITIATIVE_FIELDS) {
              expect(
                init[field] !== undefined && init[field] !== null,
                `Playbook "${p.id}" initiative "${init.id}" missing field "${field}"`
              ).toBe(true);
            }
            expect(
              Array.isArray(init.successMetrics) && init.successMetrics.length > 0,
              `Playbook "${p.id}" initiative "${init.id}" successMetrics must be a non-empty array`
            ).toBe(true);
            expect(
              Array.isArray(init.dependencies),
              `Playbook "${p.id}" initiative "${init.id}" dependencies must be an array`
            ).toBe(true);
          }
        }
      }
    });

    it("every initiative leverId resolves to a live lever", () => {
      for (const p of PLAYBOOKS) {
        for (const k of PHASE_KEYS) {
          for (const init of p.timeline[k].initiatives) {
            expect(
              leverIds.includes(init.leverId),
              `Playbook "${p.id}" initiative "${init.id}" references leverId "${init.leverId}" not found in VALUE_LEVERS`
            ).toBe(true);
          }
        }
      }
    });

    it("every initiative dependency resolves to a sibling initiative ID within the same playbook", () => {
      for (const p of PLAYBOOKS) {
        // Collect all initiative IDs across all phases for this playbook
        const allInitIds = PHASE_KEYS.flatMap((k) =>
          p.timeline[k].initiatives.map((init) => init.id)
        );
        for (const k of PHASE_KEYS) {
          for (const init of p.timeline[k].initiatives) {
            for (const dep of init.dependencies) {
              expect(
                allInitIds.includes(dep),
                `Playbook "${p.id}" initiative "${init.id}" dependency "${dep}" not found in playbook initiatives`
              ).toBe(true);
            }
          }
        }
      }
    });
  });

  describe("Company question IDs (atom-level schema)", () => {
    it("every company question has an id", () => {
      for (const company of COMPANIES) {
        expect(Array.isArray(company.questions), `${company.id} missing questions`).toBe(true);
        for (let i = 0; i < company.questions.length; i++) {
          const q = company.questions[i];
          expect(
            typeof q.id === "string" && q.id.length > 0,
            `Company "${company.id}" question[${i}] missing id`
          ).toBe(true);
        }
      }
    });

    it("question IDs are well-formed kebab-case ending in -qN", () => {
      const pattern = /^[a-z0-9-]+-q\d+$/;
      for (const company of COMPANIES) {
        for (const q of company.questions) {
          expect(
            pattern.test(q.id),
            `Question id "${q.id}" in company "${company.id}" doesn't match ${pattern}`
          ).toBe(true);
        }
      }
    });

    it("question IDs are globally unique across all companies", () => {
      const seen = new Set();
      for (const company of COMPANIES) {
        for (const q of company.questions) {
          expect(seen.has(q.id), `Duplicate question id: ${q.id}`).toBe(false);
          seen.add(q.id);
        }
      }
    });

    it("question IDs are prefixed with their parent company id", () => {
      for (const company of COMPANIES) {
        for (const q of company.questions) {
          expect(
            q.id.startsWith(`${company.id}-q`),
            `Question id "${q.id}" should start with "${company.id}-q"`
          ).toBe(true);
        }
      }
    });
  });

  describe("Learn module exercise coverage", () => {
    const EXERCISE_TYPES = ["exercise", "calculationExercise"];
    const allSubsections = LEARN_CONTENT.flatMap((s) => s.subsections);

    it("every subsection has at least one exercise", () => {
      for (const sub of allSubsections) {
        const exercises = sub.blocks.filter((b) => EXERCISE_TYPES.includes(b.type));
        expect(
          exercises.length,
          `Subsection "${sub.id}" (${sub.title}) has no exercise or calculationExercise block`
        ).toBeGreaterThan(0);
      }
    });

    it("exercise IDs are unique across the whole learn module", () => {
      const ids = allSubsections
        .flatMap((sub) => sub.blocks)
        .filter((b) => EXERCISE_TYPES.includes(b.type))
        .map((b) => b.id);
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      expect(dupes, `Duplicate exercise IDs: ${dupes.join(", ")}`).toHaveLength(0);
    });

    it("every exercise has a non-empty string id", () => {
      for (const sub of allSubsections) {
        for (const block of sub.blocks) {
          if (EXERCISE_TYPES.includes(block.type)) {
            expect(
              typeof block.id === "string" && block.id.length > 0,
              `Exercise in subsection "${sub.id}" is missing an id`
            ).toBe(true);
          }
        }
      }
    });
  });
});
