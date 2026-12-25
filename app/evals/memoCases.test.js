// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { COMPANIES } from "../src/data/companies.js";
import { askingPrice } from "../src/data/memoCases.js";
import { memoProblems } from "../src/utils/memoFormat.js";
import { MEMO_RUBRIC } from "../src/utils/memoRubric.js";
import { MEMO_CASES } from "./memoCases.js";
import { runEval } from "./runner.js";

const company = (id) => COMPANIES.find((c) => c.id === id);

describe("memo eval cases", () => {
  const rows = MEMO_CASES.flatMap((c) =>
    Object.entries(c.answers).map(([variant, { memo }]) => [`${c.id} ${variant}`, c.companyId, memo]),
  );

  // The screen would refuse anything else, so the eval would test the impossible.
  it.each(rows)("%s could be submitted from the app", (_, companyId, memo) => {
    expect(memoProblems(memo, askingPrice(company(companyId)).ev)).toEqual([]);
  });

  it("runs through the memo grader and scores on the overall", async () => {
    const parse = vi.fn(async () => ({
      parsed_output: {
        dimensions: Object.fromEntries(
          MEMO_RUBRIC.map(({ key }) => [key, { quote: "", reason: "r", fix: "f", score: 2 }]),
        ),
        summary: "s",
        overall: 3,
      },
      usage: { input_tokens: 1, output_tokens: 1 },
    }));
    const runs = await runEval({
      client: { messages: { parse } }, cases: MEMO_CASES.slice(0, 1), repeats: 1, concurrency: 1,
    });
    expect(runs.map((r) => r.score)).toEqual([3, 3, 3, 3, 3]);
    expect(parse.mock.calls[0][0].messages[0].content).toContain("<trainee_memo>");
  });
});
