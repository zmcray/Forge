/**
 * Grading for the paper LBO.
 *
 * A line counts when it matches the key, or when it matches what the learner's
 * own earlier figures in the same stage imply (an error is charged once, where
 * it was made). An answer nearer a known slip than a right figure is a miss,
 * however small the gap. Each stage opens on the correct figures, so nothing
 * carries from one stage into the next.
 *
 * Score: one point a line, three for the go or no-go call, two for the biggest
 * driver. 90% is a 5, 75% a 4, 55% a 3, 35% a 2, less is a 1. A wrong
 * call caps the score at 3, however clean the arithmetic.
 */
import { gradeNumeric } from "./expectedAnswer";
import { parseNumericInput } from "./format";
import { LINE_COUNT, STAGES, formatLine, keyValues } from "./lboLines";

const DECISION_POINTS = 3;
const DRIVER_POINTS = 2;
const WRONG_CALL_CAP = 3;
const CUTS = [[0.9, 5], [0.75, 4], [0.55, 3], [0.35, 2]];

export const SCORE_RULE =
  "One point for each line, three for the call and two for the biggest driver. A line with the right method earns its point even when it carries an earlier error. 90% scores 5, 75% scores 4, 55% scores 3 and 35% scores 2. A wrong call caps the score at 3.";

export const DRIVER_LABELS = {
  ebitdaGrowth: "EBITDA growth",
  multipleExpansion: "Change in multiple",
  debtPaydown: "Debt paydown",
};

/** Absolute floors let hand rounding pass on the smallest companies. */
export function lineBands(value, unit) {
  if (unit === "x") return { exact: 0.05, close: 0.1, off: 0.3 };
  if (unit === "%") return { exact: 0.5, close: 1.2, off: 4 };
  const size = Math.abs(value);
  return {
    exact: Math.max(0.03, size * 0.005),
    close: Math.max(0.08, size * 0.015),
    off: Math.max(0.3, size * 0.1),
  };
}

const passes = (answer, value, unit) =>
  ["exact", "close"].includes(gradeNumeric(answer, { value, unit, bands: lineBands(value, unit) }).band);

/** How far rounding alone can move a figure typed to this many decimals. One decimal is always allowed. */
const roundingRoom = (text) => 0.5 * 10 ** -Math.max(1, text.match(/\.(\d+)/)?.[1].length ?? 0) + 1e-9;

/**
 * The wrong turn this answer matches better than it matches a right figure, or
 * null. Some slips land inside the pass band, so this is asked before the band.
 * An answer that is a right figure, rounded, is never a slip.
 */
function findSlip(line, { answer, room, rights, bases, model }) {
  const toRight = Math.min(...rights.map((right) => Math.abs(answer - right)));
  if (toRight <= room) return null;
  const nearest = (line.slips ?? [])
    .flatMap(([calc, message]) => bases.map((v) => ({ message, wrong: calc(v, model) })))
    .filter(({ wrong }) => passes(answer, wrong, line.unit) && Math.abs(answer - wrong) < toRight)
    .sort((a, b) => Math.abs(answer - a.wrong) - Math.abs(answer - b.wrong))[0];
  return nearest?.message ?? null;
}

/**
 * Grade one stage. `inputs` holds the typed text by line id.
 * status: "right" | "carried" | "missed"
 */
export function gradeStage(stageIndex, model, inputs) {
  const key = keyValues(model);
  const own = { ...key }; // earlier stages stay at the key
  let earlierMiss = false;
  return STAGES[stageIndex].lines.map((line) => {
    const text = String(inputs[line.id] ?? "");
    const answer = parseNumericInput(text);
    const implied = line.calc(own, model);
    const graded = {
      id: line.id, label: line.label, unit: line.unit, answer, stage: stageIndex,
      key: key[line.id], work: line.work(key, model), implied: null, slip: null,
    };
    if (answer === null) {
      earlierMiss = true;
      return { ...graded, status: "missed" };
    }
    const slip = findSlip(line, {
      answer, room: roundingRoom(text), rights: [key[line.id], implied], bases: [own, key], model,
    });
    const matchesKey = !slip && passes(answer, key[line.id], line.unit);
    const matchesOwn = !slip && passes(answer, implied, line.unit);
    own[line.id] = answer;
    if (matchesKey) return { ...graded, status: "right" };
    if (matchesOwn) {
      // Without an earlier miss the gap is only accumulated rounding.
      return earlierMiss ? { ...graded, status: "carried", implied } : { ...graded, status: "right" };
    }
    earlierMiss = true;
    return { ...graded, status: "missed", slip };
  });
}

/** The go or no-go call, also right when it follows from the learner's own IRR. */
export function gradeVerdict(model, verdict, exitLines) {
  const right = model.clearsHurdle ? "yes" : "no";
  const irr = exitLines.find((line) => line.id === "irr");
  const ownCall = irr.answer !== null && (irr.answer >= model.a.hurdle ? "yes" : "no");
  const decision =
    verdict.decision === right ? "right"
      : irr.status !== "right" && verdict.decision && verdict.decision === ownCall ? "carried"
        : "missed";
  return { decision, driver: verdict.driver === model.split.biggest ? "right" : "missed" };
}

export function gradeRun(model, inputs, verdict) {
  const stages = STAGES.map((_, i) => gradeStage(i, model, inputs));
  const lines = stages.flat();
  const call = gradeVerdict(model, verdict, stages[3]);
  const earned = lines.filter((line) => line.status !== "missed").length;
  const points =
    earned + (call.decision === "missed" ? 0 : DECISION_POINTS) + (call.driver === "missed" ? 0 : DRIVER_POINTS);
  const share = points / (LINE_COUNT + DECISION_POINTS + DRIVER_POINTS);
  const raw = CUTS.find(([cut]) => share >= cut)?.[1] ?? 1;
  return {
    stages, lines, call, earned, points,
    maxPoints: LINE_COUNT + DECISION_POINTS + DRIVER_POINTS,
    missed: lines.filter((line) => line.status === "missed"),
    score: call.decision === "missed" ? Math.min(raw, WRONG_CALL_CAP) : raw,
  };
}

/** Year 1 lines carry short labels in their own stage, so name the year elsewhere. */
export function nameLine({ stage, label }) {
  if (stage !== 1) return label;
  return `Year 1 ${label === "EBITDA" ? label : label.toLowerCase()}`;
}

/** The run in the shape the score log and progress screens read. */
export function summarizeRun(model, run, verdict) {
  const { exit, a } = model;
  const strengths = STAGES.filter((_, i) => run.stages[i].every((line) => line.status !== "missed"))
    .map((stage) => `${stage.title}: right method on every line.`);
  if (run.call.driver === "right") strengths.push(`Named ${DRIVER_LABELS[verdict.driver]} as the biggest driver.`);

  const gaps = run.missed.slice(0, 4).map((line) => `${nameLine(line)}: ${line.slip ?? `${line.work}.`}`);
  if (run.call.decision === "missed") gaps.push(`The call: IRR is ${formatLine(exit.irr, "%")} against a ${a.hurdle}% hurdle.`);

  const suggestion = run.missed.length
    ? `Start with ${nameLine(run.missed[0])}. It is the first line that went wrong.`
    : "Try a deal in a different industry, and work without looking back at the prompt.";
  const typed = Object.fromEntries(run.lines.map((line) => [line.id, line.answer]));
  const answer = [
    `Sponsor equity ${formatLine(typed.equity ?? 0, "$M")}, exit equity ${formatLine(typed.exitEquity ?? 0, "$M")}, MOIC ${formatLine(typed.moic ?? 0, "x")}, IRR ${formatLine(typed.irr ?? 0, "%")}.`,
    `Call: ${verdict.decision === "yes" ? "do the deal" : "pass at this price"}. Biggest driver: ${DRIVER_LABELS[verdict.driver] ?? "not chosen"}.`,
    `${run.earned} of ${run.lines.length} lines had the right method.`,
  ].join(" ");
  return { answer, feedback: { strengths, gaps, suggestion } };
}
