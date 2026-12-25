/* global console */
// Sends every case through the production grading request. The client is
// passed in, so tests run it against a mock.
import { buildGradeRequest, validateFeedback } from "../api/_lib/grading.js";
import { buildMemoRequest, validateMemoGrade } from "../api/_lib/memoGrading.js";
import { buildCaseInput } from "./cases.js";

// How each kind of case becomes a request, and its reply a `{ score }`.
const ANSWER = {
  request: (testCase, text) => buildGradeRequest(buildCaseInput(testCase, text)),
  read: validateFeedback,
};
const MEMO = {
  request: ({ companyId }, memo) => buildMemoRequest({ companyId, memo }),
  read: (output, memo) => {
    const grade = validateMemoGrade(output, memo);
    return { ...grade, score: grade.overall };
  },
};

export async function runEval({ client, cases, repeats, concurrency }) {
  const jobs = cases.flatMap((testCase) =>
    Object.entries(testCase.answers).flatMap(([variant, { text, memo, band }]) =>
      Array.from({ length: repeats }, (_, repeat) => ({
        testCase,
        work: memo ?? text,
        kind: memo ? MEMO : ANSWER,
        record: { questionId: testCase.id, variant, repeat, band },
      })),
    ),
  );

  const runs = new Array(jobs.length);
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const index = next++;
      const { testCase, work, kind, record } = jobs[index];
      try {
        const response = await client.messages.parse(kind.request(testCase, work));
        const feedback = kind.read(response.parsed_output, work);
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
