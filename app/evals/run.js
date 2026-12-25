// `npm run eval`: grade the hand-written answers with the live model and report
// how well the grades match. `npm run eval -- memo` grades the IC memos instead.
// Spends real money; not part of CI.
/* global process, URL */
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { GRADING_MODEL } from "../api/_lib/grading.js";
import { CASES } from "./cases.js";
import { MEMO_CASES } from "./memoCases.js";
import { runEval } from "./runner.js";
import { summarize } from "./score.js";

const REPEATS = 3;
const CONCURRENCY = Number(process.env.EVAL_CONCURRENCY) || 4;

if (!process.env.ANTHROPIC_API_KEY) {
  process.stderr.write("ANTHROPIC_API_KEY is not set. See evals/README.md.\n");
  process.exit(1);
}

const print = (line) => process.stdout.write(`${line}\n`);
const percent = (n) => `${Math.round(n * 100)}%`;

const runs = await runEval({
  client: new Anthropic(),
  cases: process.argv[2] === "memo" ? MEMO_CASES : CASES,
  repeats: REPEATS,
  concurrency: CONCURRENCY,
});
const report = summarize(runs);

print(`Model ${GRADING_MODEL}: ${report.graded} graded, ${report.failed} failed`);
print(`Band agreement: ${percent(report.bandAgreement)}`);
for (const [variant, v] of Object.entries(report.byVariant)) {
  print(
    `  ${variant.padEnd(10)} ${v.inBand}/${v.graded} in band, mean ${v.meanScore.toFixed(2)}`,
  );
}
const { ordered, total, broken, incomplete } = report.ordering;
print(`Ordering (strong > partial > bad): ${ordered}/${total} questions`);
if (broken.length) print(`  broken: ${broken.join(", ")}`);
if (incomplete.length) print(`  incomplete: ${incomplete.join(", ")}`);
print(
  `Spread across repeats: mean ${report.spread.mean.toFixed(2)}, max ${report.spread.max}`,
);
if (report.spread.unstable.length)
  print(`  unstable: ${report.spread.unstable.join(", ")}`);
print(`Tokens: ${report.tokens.input} in, ${report.tokens.output} out`);
print(`Cost: $${report.costUsd.toFixed(3)}`);

const dir = fileURLToPath(new URL("./results/", import.meta.url));
mkdirSync(dir, { recursive: true });
const file = `${dir}${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
writeFileSync(file, JSON.stringify({ model: GRADING_MODEL, report, runs }, null, 2));
print(`Results: ${file}`);
// A run with failed calls is not a complete measurement.
if (report.failed) process.exitCode = 1;
