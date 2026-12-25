import { useEffect, useMemo, useState } from "react";
import { useScoringState } from "../contexts/ScoringContext";
import { computeDueQueue } from "../utils/srs";
import { isCaseAtomType, resolveCaseAtom } from "../utils/resolveCaseAtom";
import { srsStore, ingestScores } from "./srsStore";
import { useStore } from "./progressStore";

/**
 * Review queue over the SRS store: ingests newly landed scores (any surface
 * that mounts this hook drives the watermark forward; ingestion is idempotent
 * so multiple instances are safe) and exposes due atoms sorted by weighted
 * overdue-ness (weak atoms jump the queue, see computeDueQueue).
 *
 * Only atoms the Review screen can show are counted. Learn atoms need the
 * content registry, which is loaded on demand; until it arrives they are
 * assumed to resolve.
 */
export default function useReviewQueue() {
  const { allScores } = useScoringState();
  const srs = useStore(srsStore);
  const [registry, setRegistry] = useState(null);

  useEffect(() => {
    ingestScores(allScores);
  }, [allScores]);

  const due = useMemo(() => computeDueQueue(srs.atoms, new Date()), [srs]);
  const needsRegistry = due.some((a) => !isCaseAtomType(a.atomType));

  useEffect(() => {
    if (!needsRegistry) return undefined;
    let live = true;
    import("../utils/resolveAtom").then(
      (module) => live && setRegistry(module),
      (err) => console.warn("[Forge] Could not load review content:", err),
    );
    return () => {
      live = false;
    };
  }, [needsRegistry]);

  const dueAtoms = useMemo(
    () =>
      due.filter(({ atomId, atomType }) => {
        if (isCaseAtomType(atomType)) return resolveCaseAtom(atomId, atomType) !== null;
        return registry ? registry.resolveAtom(atomId, atomType) !== null : true;
      }),
    [due, registry],
  );

  return { dueAtoms, dueCount: dueAtoms.length };
}
