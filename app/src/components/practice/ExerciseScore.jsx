import { getScoreChipClass } from "../../utils/format";

const CHIP = "text-xs font-semibold px-2 py-0.5 rounded whitespace-nowrap";

/** The first score, which is the one that counts, with the latest beside it after a retry. */
export default function ExerciseScore({ first, latest, retry, warnAt }) {
  if (first === null) return null;
  return (
    <>
      <span className={`${CHIP} ${getScoreChipClass(first, { warnAt })}`}>{first}/5</span>
      {retry && latest !== null && (
        <span className="text-xs font-normal text-on-surface-variant whitespace-nowrap">Latest {latest}/5</span>
      )}
    </>
  );
}
