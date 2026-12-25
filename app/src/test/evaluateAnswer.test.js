import { describe, it, expect, vi, beforeEach } from "vitest";
import { evaluateAnswer } from "../utils/evaluateAnswer";
import { ApiError } from "../utils/api";

describe("evaluateAnswer", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("sends POST request with correct payload", async () => {
    const mockResponse = { score: 4, strengths: ["Good"], gaps: [], suggestion: null };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    const result = await evaluateAnswer({
      userAnswer: "My analysis here",
      modelAnswer: "Model answer here",
      questionText: "What is the EBITDA margin?",
      questionType: "diagnostic",
      companyContext: "Summit HVAC",
    });

    expect(fetch).toHaveBeenCalledTimes(1);
    const call = fetch.mock.calls[0];
    expect(call[0]).toBe("/api/evaluate");
    expect(call[1].method).toBe("POST");

    const body = JSON.parse(call[1].body);
    expect(body.userAnswer).toBe("My analysis here");
    expect(body.modelAnswer).toBe("Model answer here");
    expect(body.questionText).toBe("What is the EBITDA margin?");
    expect(body.questionType).toBe("diagnostic");
    expect(body.companyContext).toBe("Summit HVAC");

    expect(result).toEqual(mockResponse);
  });

  it("rejects with a typed ApiError on non-ok response", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ error: "Evaluation failed" }),
    });

    const err = await evaluateAnswer({
      userAnswer: "test",
      modelAnswer: "test",
      questionText: "test",
      questionType: "diagnostic",
    }).catch((e) => e);

    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(500);
    expect(err.message).toBe("Evaluation failed");
  });

  it("waits 28s before giving up", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({}) });
    await evaluateAnswer({ userAnswer: "a", modelAnswer: "b", questionText: "c", questionType: "risk" });
    expect(timeout).toHaveBeenCalledWith(28000);
  });

  it("rejects an over-long answer with a clear message, without calling the API", async () => {
    global.fetch = vi.fn();
    const err = await evaluateAnswer({
      userAnswer: "a".repeat(5001),
      modelAnswer: "b",
      questionText: "c",
      questionType: "risk",
    }).catch((e) => e);
    expect(err.status).toBe(400);
    expect(err.userMessage).toContain("5,000 characters");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("includes auth header", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ score: 3, strengths: [], gaps: [], suggestion: null }),
    });

    await evaluateAnswer({
      userAnswer: "test",
      modelAnswer: "test",
      questionText: "test",
      questionType: "diagnostic",
    });

    const headers = fetch.mock.calls[0][1].headers;
    expect(headers["Content-Type"]).toBe("application/json");
    expect(headers).toHaveProperty("x-forge-token");
  });

  it("forwards the company reference when there is one", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({}) });
    await evaluateAnswer({
      userAnswer: "a",
      modelAnswer: "b",
      questionText: "c",
      questionType: "risk",
      companyId: "coastal-foods",
      scenarioId: "coastal-top-customer-leaves",
    });
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body.companyId).toBe("coastal-foods");
    expect(body.scenarioId).toBe("coastal-top-customer-leaves");
    expect(body).not.toHaveProperty("companyFacts");
  });
});
