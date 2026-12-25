import { useMemo } from "react";
import { Link } from "react-router-dom";
import { DEAL_EXERCISES } from "../data/dealExercises";
import { COMPANIES, DIFFICULTY_LABELS } from "../data/companies";
import { SCENARIOS } from "../data/scenarios";
import CompanyCard from "../components/CompanyCard";
import { useScoringState } from "../contexts/ScoringContext";
import useCompanyGeneration from "../hooks/useCompanyGeneration";
import { caseProgress } from "../utils/scoreMath";

const LEVELS = [1, 2, 3];

function ScenarioRow({ scenario, progress, onStart }) {
  const company = COMPANIES.find((c) => c.id === scenario.companyId);
  const total = scenario.questions.length;
  return (
    <button
      onClick={() => onStart(company, scenario.id)}
      className="w-full h-full text-left bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-4 hover:border-primary transition-colors"
    >
      <h4 className="text-base font-bold font-headline text-on-surface">{scenario.name}</h4>
      <p className="text-xs text-on-surface-variant mt-0.5">
        {company.name}
        {progress && `, ${Math.min(progress.answered, total)} of ${total} answered, avg ${progress.avg.toFixed(1)}`}
      </p>
      <p className="text-sm text-on-surface-variant mt-2">{scenario.description}</p>
    </button>
  );
}

function CaseGroup({ title, note, children }) {
  return (
    <section className="mb-8">
      <h3 className="text-lg font-bold font-headline text-on-surface">{title}</h3>
      {note && <p className="text-sm text-on-surface-variant mt-0.5">{note}</p>}
      <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">{children}</ul>
    </section>
  );
}

/** Every case in one place: the nine companies, their scenarios, and generated ones. */
export default function PracticeList({ startPractice, generatedCompanies }) {
  const { sessions } = useScoringState();
  const generation = useCompanyGeneration();
  const progress = useMemo(() => caseProgress(sessions), [sessions]);
  const isGenerating = generation.status === "loading";

  const card = (company) => (
    <li key={company.id}>
      <CompanyCard company={company} progress={progress.get(company.id)} onSelect={(c) => startPractice(c)} />
    </li>
  );

  return (
    <div className="max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-extrabold font-headline text-on-surface tracking-tight">Practice</h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Read the financials, commit an answer, then compare it with the model answer.
          </p>
        </div>
        <div>
          <button
            onClick={generation.generate}
            disabled={isGenerating}
            className="min-h-11 px-4 rounded-lg text-sm font-semibold border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isGenerating ? "Generating, up to a minute" : "Generate a new case"}
          </button>
          {generation.error && (
            <p role="alert" className="mt-2 text-sm text-error">{generation.error}</p>
          )}
        </div>
      </div>

      <CaseGroup title="Deal exercises" note="Longer work on the same companies.">
        {DEAL_EXERCISES.map(({ type, path, title, description, minutes }) => (
          <li key={type}>
            <Link
              to={path}
              className="block w-full h-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-4 hover:border-primary transition-colors"
            >
              <h4 className="text-base font-bold font-headline text-on-surface">{title}</h4>
              <p className="text-xs text-on-surface-variant mt-0.5">About {minutes} minutes</p>
              <p className="text-sm text-on-surface-variant mt-2">{description}</p>
            </Link>
          </li>
        ))}
      </CaseGroup>

      {generatedCompanies.length > 0 && (
        <CaseGroup title="Generated cases" note="Written by AI, saved on this device. The ten newest are kept.">
          {generatedCompanies.map(card)}
        </CaseGroup>
      )}

      {LEVELS.map((level) => (
        <CaseGroup key={level} title={DIFFICULTY_LABELS[level]}>
          {COMPANIES.filter((c) => c.difficulty === level).map(card)}
        </CaseGroup>
      ))}

      <CaseGroup title="Scenarios" note="The same companies after something goes wrong.">
        {SCENARIOS.map((scenario) => (
          <li key={scenario.id}>
            <ScenarioRow scenario={scenario} progress={progress.get(scenario.id)} onStart={startPractice} />
          </li>
        ))}
      </CaseGroup>
    </div>
  );
}
