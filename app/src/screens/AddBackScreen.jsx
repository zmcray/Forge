import { dealExercise } from "../data/dealExercises";

/** Placeholder until the exercise lands. */
export default function AddBackScreen() {
  const { title, description } = dealExercise("add-back");
  return (
    <div className="max-w-5xl">
      <h2 className="text-3xl font-extrabold font-headline text-on-surface tracking-tight">{title}</h2>
      <p className="text-sm text-on-surface-variant mt-1">{description}</p>
    </div>
  );
}
