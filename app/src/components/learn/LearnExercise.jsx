import { useState } from "react";
import useFocusOnChange from "../../hooks/useFocusOnChange";
import { getExpected } from "../../utils/expectedAnswer";
import AttemptedRow from "./AttemptedRow";
import ExerciseCard from "./ExerciseCard";
import SolutionPanel from "./SolutionPanel";

/** A lesson exercise. Starts collapsed when it was attempted on an earlier visit. */
export default function LearnExercise({ exercise, isComplete, score, onComplete, onOpenChat }) {
  const [expanded, setExpanded] = useState(!isComplete);
  const focusRef = useFocusOnChange(expanded);

  if (!expanded) {
    return <AttemptedRow label={exercise.q} score={score} onOpen={() => setExpanded(true)} />;
  }

  const expected = exercise.inputMode === "quantitative" ? getExpected(exercise) : null;

  return (
    <div ref={focusRef} tabIndex={-1} role="group" aria-label="Exercise" className="scroll-mt-20 rounded-lg">
      <ExerciseCard
        atomId={exercise.id}
        atomType="learn-exercise"
        questionType={expected ? "metric" : "diagnostic"}
        prompt={exercise.q}
        expected={expected}
        payload={(userAnswer) => ({
          userAnswer,
          modelAnswer: exercise.answer,
          questionText: exercise.q,
          questionType: "diagnostic",
          companyContext: "",
        })}
        onAttempted={() => onComplete(exercise.id)}
        onOpenChat={onOpenChat}
      >
        <SolutionPanel title="Model Answer">{exercise.answer}</SolutionPanel>
      </ExerciseCard>
    </div>
  );
}
