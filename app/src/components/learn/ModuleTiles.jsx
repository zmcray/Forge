import { Link } from "react-router-dom";
import { BRIDGE_SCENARIOS } from "../../data/valueBridge";
import { COMPARISONS } from "../../data/comparisons";
import { CONCEPT_CARDS } from "../../data/conceptCards";
import { PLAYBOOKS } from "../../data/playbooks";
import { VALUE_LEVERS } from "../../data/valueLevers";
import useBridgeProgress from "../../hooks/useBridgeProgress";
import useCompareProgress from "../../hooks/useCompareProgress";
import useConceptProgress from "../../hooks/useConceptProgress";
import useLeverProgress from "../../hooks/useLeverProgress";
import usePlaybookProgress from "../../hooks/usePlaybookProgress";
import { average } from "../../utils/scoreMath";

function Tile({ to, icon, label, desc, attempts }) {
  const done = attempts.filter((a) => a.attempted).length;
  const avg = average(attempts.map((a) => a.score).filter((score) => score != null));

  return (
    <Link
      to={to}
      className="flex flex-col bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-4 hover:bg-surface-container-low hover:border-outline-variant transition-colors"
    >
      <span className="flex items-center gap-2 mb-1">
        <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-primary">
          {icon}
        </span>
        <span className="text-sm font-bold text-on-surface">{label}</span>
      </span>
      <span className="text-xs text-on-surface-variant mb-3">{desc}</span>
      <span className="mt-auto">
        <span className="flex justify-between text-xs text-on-surface-variant mb-1">
          <span>
            {done} of {attempts.length} attempted
          </span>
          {avg !== null && <span className="font-semibold text-on-surface">{avg.toFixed(1)}/5</span>}
        </span>
        <span className="block h-1.5 rounded-full bg-surface-container-high overflow-hidden">
          <span
            className="block h-full rounded-full bg-on-tertiary-container"
            style={{ width: `${(done / attempts.length) * 100}%` }}
          />
        </span>
      </span>
    </Link>
  );
}

/** The five practice modules with progress over the items that exist today. */
export default function ModuleTiles() {
  const { getCard } = useConceptProgress();
  const { getLever } = useLeverProgress();
  const { getScenario } = useBridgeProgress();
  const { getPlaybook } = usePlaybookProgress();
  const { getAnswer } = useCompareProgress();

  const modules = [
    {
      to: "/learn/concepts",
      icon: "lightbulb",
      label: "Concepts",
      desc: "What moves a deal, with red flags and real numbers",
      attempts: CONCEPT_CARDS.map(({ id }) => {
        const card = getCard(id);
        return { attempted: card.practiceAttempted, score: card.practiceScore };
      }),
    },
    {
      to: "/learn/levers",
      icon: "account_tree",
      label: "Value Levers",
      desc: "Fifteen ways to grow EBITDA after close",
      attempts: VALUE_LEVERS.map(({ id }) => {
        const lever = getLever(id);
        return { attempted: lever.exerciseAttempted, score: lever.exerciseScore };
      }),
    },
    {
      to: "/learn/bridge",
      icon: "stacked_bar_chart",
      label: "Value Bridge",
      desc: "Predict the MOIC, then find what drives it",
      attempts: BRIDGE_SCENARIOS.map(({ id }) => {
        // Work from before predictions existed has only exerciseAttempted.
        const { prediction, exerciseAttempted } = getScenario(id);
        return { attempted: exerciseAttempted || Boolean(prediction), score: prediction?.score };
      }),
    },
    {
      to: "/learn/playbooks",
      icon: "assignment",
      label: "Playbooks",
      desc: "36-month plans to sequence and challenge",
      attempts: PLAYBOOKS.map(({ id }) => {
        const playbook = getPlaybook(id);
        return { attempted: playbook.exerciseAttempted, score: playbook.exerciseScore };
      }),
    },
    {
      to: "/learn/compare",
      icon: "compare_arrows",
      label: "Compare",
      desc: "One risk, read across three industries",
      attempts: COMPARISONS.map(({ id }) => ({ attempted: getAnswer(id) !== null })),
    },
  ];

  return (
    <section aria-labelledby="learn-modules" className="mb-8">
      <h3 id="learn-modules" className="text-lg font-bold text-on-surface mb-3">
        Modules
      </h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {modules.map((module) => (
          <Tile key={module.to} {...module} />
        ))}
      </div>
    </section>
  );
}
