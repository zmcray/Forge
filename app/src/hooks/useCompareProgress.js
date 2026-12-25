import { useMemo } from "react";
import { createProgressStore, useStore } from "./progressStore";

const store = createProgressStore({ storageKey: "forge-compare", containerKey: "comparisons" });

// Module-stable mutator: the committed answer unlocks the key insight.
const commitAnswer = (comparisonId, answer) =>
  store.patchRecord(comparisonId, { answer, committedAt: new Date().toISOString() });

/** Compare is not graded: a comparison is attempted once an answer is committed. */
export default function useCompareProgress() {
  const progress = useStore(store);

  return useMemo(() => {
    const comparisons = store.getRecords(progress);
    return {
      getAnswer: (comparisonId) => comparisons[comparisonId]?.answer ?? null,
      commitAnswer,
    };
  }, [progress]);
}
