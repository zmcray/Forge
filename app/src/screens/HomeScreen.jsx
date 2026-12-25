import { useMemo, useCallback, useSyncExternalStore, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { COMPANIES } from "../data/companies";
import CompanyCard from "../components/CompanyCard";
import MasteryCard from "../components/MasteryCard";
import SmartHomeRecommendations from "../components/onboarding/SmartHomeRecommendations";
import { useScoringState } from "../contexts/ScoringContext";
import { useOnboarding } from "../contexts/OnboardingContext";
import useConsultProgress, { consultStatus } from "../hooks/useConsultProgress";
import useReviewQueue from "../hooks/useReviewQueue";
import { draftStore } from "../utils/draftStore";
import { getNextAction } from "../utils/nextAction";
import { answerLog, caseProgress, mastery, skillsByType } from "../utils/scoreMath";

// Only first-run users see the intro.
const IntroSequence = lazy(() => import("../components/onboarding/IntroSequence"));

const CASES = [...COMPANIES].sort((a, b) => a.difficulty - b.difficulty);

export default function HomeScreen({ startPractice, generatedCompanies }) {
  const navigate = useNavigate();
  const { sessions } = useScoringState();
  const { isIntroComplete, currentIntroStep, advanceIntro, skipIntro, completeIntro } = useOnboarding();
  const { dueCount } = useReviewQueue();
  const { drafts } = useSyncExternalStore(draftStore.subscribe, draftStore.getSnapshot);

  const { getRecord } = useConsultProgress();

  const action = useMemo(() => {
    const consultStarted = COMPANIES.map((c) => c.id).filter((id) => consultStatus(getRecord(id)) === "started");
    return getNextAction({ sessions, drafts, dueCount, generatedCompanies, consultStarted });
  }, [sessions, drafts, dueCount, generatedCompanies, getRecord]);
  const progress = useMemo(() => caseProgress(sessions), [sessions]);
  const level = useMemo(() => mastery(skillsByType(answerLog(sessions))), [sessions]);

  const handleIntroStartPractice = useCallback(() => navigate("/practice/summit-hvac"), [navigate]);

  return (
    <div className="max-w-7xl">
      {!isIntroComplete && (
        <Suspense fallback={null}>
          <IntroSequence
            currentStep={currentIntroStep}
            onAdvance={advanceIntro}
            onSkip={skipIntro}
            onComplete={completeIntro}
            startPractice={handleIntroStartPractice}
          />
        </Suspense>
      )}

      <h2 className="text-2xl font-extrabold font-headline text-on-surface tracking-tight mb-3">
        PE Financial Analyst
      </h2>

      <div className="grid gap-4 mb-3 lg:grid-cols-3">
        <section
          aria-label="Next step"
          className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant/40 rounded-xl px-5 py-4 flex flex-col items-start"
        >
          <p className="text-sm font-medium text-tertiary">{action.eyebrow}</p>
          <h3 className="text-2xl md:text-3xl font-extrabold font-headline text-on-surface tracking-tight mt-1">
            {action.title}
          </h3>
          <p className="text-sm md:text-base text-on-surface-variant mt-1 mb-4 max-w-xl">{action.description}</p>
          <button
            onClick={() => navigate(action.route)}
            className="mt-auto min-h-12 px-6 rounded-lg text-base font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity"
          >
            {action.cta}
          </button>
        </section>
        <MasteryCard mastery={level} onViewProgress={() => navigate("/progress")} />
      </div>

      <SmartHomeRecommendations excludeRoute={action.route} />

      <section>
        <div className="flex items-center justify-between gap-4 mb-2">
          <h3 className="text-lg font-bold font-headline text-on-surface">Cases</h3>
          <button
            onClick={() => navigate("/practice")}
            className="min-h-10 text-sm font-semibold text-primary text-right hover:underline"
          >
            Scenarios and generated cases
          </button>
        </div>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {CASES.map((company) => (
            <li key={company.id}>
              <CompanyCard company={company} progress={progress.get(company.id)} onSelect={(c) => startPractice(c)} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
