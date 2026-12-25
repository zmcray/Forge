import { dealExercise } from "../data/dealExercises";

/** Placeholder until the exercise lands. */
export default function MemoScreen() {
  const { title, description } = dealExercise("ic-memo");
  return (
    <div className="max-w-5xl">
      <h2 className="text-3xl font-extrabold font-headline text-on-surface tracking-tight">{title}</h2>
      <p className="text-sm text-on-surface-variant mt-1">{description}</p>
    </div>
  );
}
