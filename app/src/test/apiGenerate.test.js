// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { mockCreate } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
}));

vi.mock("@anthropic-ai/sdk", () => ({
  default: class MockAnthropic {
    messages = {
      create: mockCreate,
    };
  },
}));

function makeCompany(overrides = {}) {
  return {
    name: "Atlas Specialty Services",
    industry: "Business Services",
    description: "Regional compliance services provider with recurring customer contracts.",
    revenue: 20,
    difficulty: 2,
    context: "Founder wants a partial exit and needs help professionalizing sales.",
    incomeStatement: {
      years: [2024, 2025],
      revenue: [16, 20],
      cogs: [9.6, 12],
      grossProfit: [6.4, 8],
      sgaExpense: [3.1, 4],
      ownerComp: [0.8, 0.9],
      depreciation: [0.4, 0.5],
      amortization: [0.1, 0.1],
      interestExpense: [0.2, 0.3],
      otherIncome: [0, 0],
      netIncome: [0.9, 1.2],
      addBacks: { ownerPerks: 0.2, oneTimeExpenses: 0.3, aboveMarketRent: 0 },
    },
    balanceSheet: {
      cash: 1.1,
      ar: 2.8,
      inventory: 0.2,
      otherCurrentAssets: 0.1,
      ppe: 2.5,
      goodwill: 0,
      otherLtAssets: 0.2,
      ap: 1.4,
      currentDebt: 0.3,
      accruedExpenses: 0.6,
      ltDebt: 2.1,
      otherLtLiabilities: 0.1,
      equity: 2.4,
    },
    cashFlow: {
      netIncome: 1.2,
      da: 0.6,
      changeWc: -0.4,
      capex: -0.5,
      debtPayments: -0.3,
      distributions: -0.4,
    },
    keyMetrics: {
      ebitda: 2.1,
      adjustedEbitda: 2.6,
      ebitdaMargin: 10.5,
      adjustedEbitdaMargin: 13,
      grossMargin: 40,
      revenueGrowth: 25,
      recurringRevenuePct: 62,
      customerConcentration: 18,
      employeeCount: 54,
      avgRevenuePerEmployee: 0.37,
    },
    redFlags: ["Founder controls key enterprise relationships", "Working capital grows with revenue"],
    greenFlags: ["62% recurring revenue", "Low capex intensity", "Healthy revenue growth"],
    questions: [
      { q: "What is adjusted EBITDA margin?", hint: "Divide adjusted EBITDA by revenue.", answer: "13%.", expected: { value: 13, unit: "%" }, type: "metric" },
      { q: "What are the add-backs?", hint: "Use owner perks and one-time expenses.", answer: "$0.5M.", expected: { value: 0.5, unit: "$M" }, type: "adjustment" },
      { q: "What is the enterprise value at 6x?", hint: "Multiply adjusted EBITDA by 6.", answer: "$15.6M.", expected: { value: 15.6, unit: "$M" }, type: "valuation" },
      { q: "What is the key risk?", hint: "Look at founder dependence.", answer: "Founder-led sales.", type: "risk", keywords: ["founder", "sales"] },
      { q: "What diligence matters most?", hint: "Look at recurring contracts.", answer: "Contract quality.", type: "diagnostic", keywords: ["contracts"] },
      { q: "Would you invest?", hint: "Balance growth and founder risk.", answer: "Qualified yes.", type: "thesis", keywords: ["growth", "risk"] },
    ],
    ...overrides,
  };
}

// The handler now requests plain JSON and parses the text itself, so a model
// response is a content array with a single text block holding the JSON.
function modelResponse(company) {
  return { content: [{ type: "text", text: JSON.stringify(company) }] };
}

function makeRequest({ method = "POST", headers = {} } = {}) {
  return new Request("http://localhost/api/generate", {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: method === "POST" ? JSON.stringify({}) : undefined,
  });
}

describe("api/generate", () => {
  let POST;

  beforeEach(async () => {
    vi.resetModules();
    mockCreate.mockReset();
    delete process.env.FORGE_AUTH_TOKEN;
    delete process.env.ANTHROPIC_API_KEY;
    const mod = await import("../../api/generate.js");
    POST = mod.POST;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.FORGE_AUTH_TOKEN;
    delete process.env.ANTHROPIC_API_KEY;
  });

  it("returns 429 with Retry-After after a per-IP burst", async () => {
    mockCreate.mockResolvedValue(modelResponse(makeCompany()));
    let lastRes;
    for (let i = 0; i < 6; i += 1) {
      lastRes = await POST(makeRequest({ headers: { "x-forwarded-for": "203.0.113.60" } }));
    }
    expect(lastRes.status).toBe(429);
    expect(Number(lastRes.headers.get("Retry-After"))).toBeGreaterThan(0);
  });

  it("returns 405 for non-POST requests", async () => {
    const res = await POST(makeRequest({ method: "GET" }));
    expect(res.status).toBe(405);
  });

  it("returns 401 when auth token is configured but missing", async () => {
    process.env.FORGE_AUTH_TOKEN = "secret";
    const res = await POST(makeRequest());
    expect(res.status).toBe(401);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("generates a normalized company from the model's JSON", async () => {
    mockCreate.mockResolvedValueOnce(modelResponse(makeCompany()));

    const res = await POST(makeRequest());
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.id).toMatch(/^generated-atlas-specialty-services-/);
    expect(data._generated).toBe(true);
    expect(data.questions[0].id).toBe("generated-atlas-specialty-services-q1");
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        // Plain JSON generation via messages.create — strict structured outputs
        // (output_config.format) compile a grammar too large for this schema.
        model: "claude-haiku-4-5",
        messages: [
          { role: "user", content: expect.stringContaining("Generate one realistic") },
        ],
      }),
      expect.anything(),
    );
    // The structured-output format param must NOT be sent (it caused the grammar error).
    expect(mockCreate.mock.calls[0][0].output_config).toBeUndefined();
  });

  it("retries once when the first generated company is financially inconsistent", async () => {
    mockCreate
      .mockResolvedValueOnce(
        modelResponse(
          makeCompany({
            incomeStatement: { ...makeCompany().incomeStatement, grossProfit: [6.4, 12] },
          }),
        ),
      )
      .mockResolvedValueOnce(modelResponse(makeCompany({ name: "Boreal Field Services" })));

    const res = await POST(makeRequest());
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(data.name).toBe("Boreal Field Services");
    expect(data._warnings).toBeUndefined();
  });

  it("returns warnings if both attempts are inconsistent", async () => {
    const inconsistent = makeCompany({
      incomeStatement: { ...makeCompany().incomeStatement, grossProfit: [6.4, 12] },
    });
    mockCreate
      .mockResolvedValueOnce(modelResponse(inconsistent))
      .mockResolvedValueOnce(modelResponse(inconsistent));

    const res = await POST(makeRequest());
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(data._warnings).toContain("Gross profit mismatch in year 2");
  });

  it("returns 502 when the generated company is structurally incomplete", async () => {
    const { balanceSheet, ...rest } = makeCompany();
    const missingKey = { ...rest, balanceSheet: { ...balanceSheet } };
    delete missingKey.balanceSheet.ltDebt;
    mockCreate.mockResolvedValue(modelResponse(missingKey));

    const res = await POST(makeRequest());
    const data = await res.json();

    expect(res.status).toBe(502);
    expect(data.error).toContain("Generation failed");
    expect(mockCreate).toHaveBeenCalledTimes(2);
  });

  it("returns 502 when a numeric leaf is string-typed", async () => {
    const company = makeCompany();
    company.balanceSheet.cash = "1.1";
    mockCreate.mockResolvedValue(modelResponse(company));

    const res = await POST(makeRequest());
    const data = await res.json();

    expect(res.status).toBe(502);
    expect(data.error).toContain("Generation failed");
  });

  it("returns 502 when the Anthropic call fails on every attempt", async () => {
    mockCreate.mockRejectedValue(new Error("network down"));

    const res = await POST(makeRequest());
    const data = await res.json();

    expect(res.status).toBe(502);
    expect(data.error).toContain("Generation failed");
  });

  it("returns 502 when the model response is not valid JSON", async () => {
    mockCreate.mockResolvedValue({ content: [{ type: "text", text: "I cannot help with that." }] });

    const res = await POST(makeRequest());
    expect(res.status).toBe(502);
  });

  it("requires an answer key on each quantitative question", async () => {
    const company = makeCompany();
    delete company.questions[0].expected;
    mockCreate.mockResolvedValue(modelResponse(company));
    expect((await POST(makeRequest())).status).toBe(502);
  });

  it.each([
    ["a bad unit", { value: 13, unit: "percent" }],
    ["a string value", { value: "13", unit: "%" }],
    ["a range that excludes the value", { value: 13, unit: "%", range: [1, 2] }],
    ["unordered bands", { value: 13, unit: "%", bands: { exact: 3, close: 2, off: 1 } }],
  ])("rejects an answer key with %s", async (_name, expected) => {
    const company = makeCompany();
    company.questions[0].expected = expected;
    mockCreate.mockResolvedValue(modelResponse(company));
    expect((await POST(makeRequest())).status).toBe(502);
  });

  it("requires exactly one question per type", async () => {
    const company = makeCompany();
    company.questions[4] = { ...company.questions[3] };
    mockCreate.mockResolvedValue(modelResponse(company));
    expect((await POST(makeRequest())).status).toBe(502);
  });

  it.each([
    ["top-level revenue that disagrees with the statement", (c) => { c.revenue = 35; }],
    ["negative revenue", (c) => { c.incomeStatement.revenue = [-16, 20]; }],
    ["a concentration over 100%", (c) => { c.keyMetrics.customerConcentration = 140; }],
    ["zero employees", (c) => { c.keyMetrics.employeeCount = 0; }],
    ["a negative add-back", (c) => { c.incomeStatement.addBacks.ownerPerks = -1; }],
  ])("rejects %s", async (_name, mutate) => {
    const company = makeCompany();
    mutate(company);
    mockCreate.mockResolvedValue(modelResponse(company));
    expect((await POST(makeRequest())).status).toBe(502);
  });

  it("recomputes derived metrics and warns when the model got them wrong", async () => {
    const company = makeCompany();
    company.keyMetrics.adjustedEbitda = 9;
    company.keyMetrics.adjustedEbitdaMargin = 45;
    company.cashFlow.netIncome = 7;
    mockCreate.mockResolvedValue(modelResponse(company));
    const data = await (await POST(makeRequest())).json();
    expect(data.keyMetrics.adjustedEbitda).toBe(2.6);
    expect(data.keyMetrics.adjustedEbitdaMargin).toBe(13);
    expect(data.cashFlow.netIncome).toBe(1.2);
    expect(data._warnings.length).toBeGreaterThan(0);
  });

  it("disables SDK retries and bounds each attempt", async () => {
    mockCreate.mockResolvedValue(modelResponse(makeCompany()));
    await POST(makeRequest());
    const options = mockCreate.mock.calls[0][1];
    expect(options.maxRetries).toBe(0);
    expect(options.timeout).toBeLessThanOrEqual(45000);
  });

  it("returns the first usable result when there is no time for a retry", async () => {
    const company = makeCompany();
    company.keyMetrics.revenueGrowth = 60;
    let now = 1_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    mockCreate.mockImplementation(async () => {
      now += 44_000;
      return modelResponse(company);
    });
    const res = await POST(makeRequest());
    expect(res.status).toBe(200);
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect((await res.json())._warnings).toBeDefined();
  });
});
