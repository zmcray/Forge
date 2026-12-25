import { getExpected } from "../../utils/expectedAnswer";
import { STATUS_CHIP_COLORS } from "../../utils/format";
import { leverMathAtomId } from "../../utils/learnScores";
import ExerciseCard from "./ExerciseCard";
import SolutionPanel from "./SolutionPanel";

const passOrMiss = (band) =>
  band === "exact"
    ? { label: "PASSED", classes: STATUS_CHIP_COLORS.success }
    : { label: "MISS", classes: STATUS_CHIP_COLORS.error };

/**
 * Commit-first quantitative micro-exercise for a value lever. Pass/fail is the
 * "exact" band of the exercise's own answer key; the delta gives finer-grained
 * feedback on how far off the answer was.
 */
export default function LeverQuantExercise({ exercise, leverId }) {
  return (
    <ExerciseCard
      atomId={leverMathAtomId(leverId)}
      atomType="lever"
      questionType="metric"
      title="Quick Math"
      headerClass="bg-surface-container-high text-on-surface"
      prompt={exercise.prompt}
      expected={getExpected(exercise)}
      revealLabel="Check Answer"
      renderBand={passOrMiss}
    >
      <SolutionPanel title="Worked Solution">{exercise.solution}</SolutionPanel>
    </ExerciseCard>
  );
}
