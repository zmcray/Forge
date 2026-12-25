/* global console */
// Sends every case through the production grading request. The client is
// passed in, so tests run it against a mock.
import { buildGradeRequest, validateFeedback } from "../api/_lib/grading.js";
import { buildCaseInput } from "./cases.js";

export async function runEval({ client, cases, repeats, concurrency }) {
  const jobs = cases.flatMap((testCase) =>
    Object.entries(testCase.answers).flatMap(([variant, { text, band }]) =>
      Array.from({ length: repeats }, (_, repeat) => ({
        testCase,
        text,
        record: { questionId: testCase.id, variant, repeat, band },
      })),
    ),
  );

  const runs = new Array(jobs.length);
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const index = next++;
      const { testCase, text, record } = jobs[index];
      try {
        const response = await client.messages.parse(
          buildGradeRequest(buildCaseInput(testCase, text)),
        );
        const feedback = validateFeedback(response.parsed_output);
        runs[index] = {
          ...record,
          score: feedback.score,
          feedback,
          usage: response.usage,
        };
      } catch (err) {
        console.error(`${record.questionId}/${record.variant} failed: ${err.message}`);
        runs[index] = { ...record, score: null, error: err.message };
      }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  return runs;
}
