import { CONCEPT_CARDS } from "../data/conceptCards";
import { VALUE_LEVERS } from "../data/valueLevers";
import { PLAYBOOKS } from "../data/playbooks";
import { BRIDGE_SCENARIOS } from "../data/valueBridge";
import { LEARN_CONTENT } from "../data/learnContent";
import { leverIdFromMathAtom } from "./learnScores";
import { isCaseAtomType, resolveCaseAtom } from "./resolveCaseAtom";

const LEARN_REGISTRY = {
  concept: { items: () => CONCEPT_CARDS, path: "concepts" },
  lever: { items: () => VALUE_LEVERS, path: "levers" },
  playbook: { items: () => PLAYBOOKS, path: "playbooks" },
  bridge: { items: () => BRIDGE_SCENARIOS, path: "bridge" },
};

/** The lesson exercise itself, so the review card can ask its question. */
function resolveLessonExercise(atomId) {
  for (const subsection of LEARN_CONTENT.flatMap((s) => s.subsections)) {
    const block = subsection.blocks.find((b) => b.id === atomId);
    if (block) return { title: block.q ?? block.instruction, subsection };
  }
  return null;
}

/**
 * Resolve a persisted SRS atom back to reviewable content. Imports the full
 * learn data surface, so keep callers behind a lazy route boundary.
 *
 * Returns null for unknown types or IDs that no longer exist (content can be
 * renamed or removed between sessions; stale atoms must not crash review).
 *
 * - company-question: `{ kind, title, company, question }` (replayable in QuestionCard)
 * - concept/lever/playbook/bridge: `{ kind, title, link, linkLabel }` into the learn surface
 * - learn-exercise: `{ kind, title, link, linkLabel }` into the lesson it sits in
 * - consult stages: `{ kind, title, link, linkLabel }` into Consult
 */
export function resolveAtom(atomId, atomType) {
  if (isCaseAtomType(atomType)) return resolveCaseAtom(atomId, atomType);

  if (atomType === "learn-exercise") {
    const found = resolveLessonExercise(atomId);
    if (!found) return null;
    return {
      kind: "lesson exercise",
      title: found.title,
      link: `/learn/lesson/${found.subsection.id}`,
      linkLabel: `Open lesson ${found.subsection.title}`,
    };
  }

  const mathLeverId = atomType === "lever" ? leverIdFromMathAtom(atomId) : null;
  const lever = mathLeverId && VALUE_LEVERS.find((l) => l.id === mathLeverId);
  if (lever?.quantExercise) {
    return {
      kind: atomType,
      title: lever.quantExercise.prompt,
      link: `/learn/levers/${lever.id}`,
      linkLabel: "Open in Learn",
    };
  }

  const registry = LEARN_REGISTRY[atomType];
  if (!registry) return null;
  const item = registry.items().find((i) => i.id === atomId);
  if (!item) return null;
  return {
    kind: atomType,
    title: item.title || item.label || item.name || atomId,
    link: `/learn/${registry.path}/${atomId}`,
    linkLabel: "Open in Learn",
  };
}
