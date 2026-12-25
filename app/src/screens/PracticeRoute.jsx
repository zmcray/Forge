import { useMemo, useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { COMPANIES } from "../data/companies";
import { dealExercise } from "../data/dealExercises";
import { SCENARIOS } from "../data/scenarios";
import usePracticeSession from "../hooks/usePracticeSession";
import PracticeScreen from "./PracticeScreen";

// Further steps on the company just worked, the memo first. Ids are exercise types.
const DEBRIEF_EXERCISES = [
  {
    id: "ic-memo",
    label: "Write the IC memo",
    detail: "Make the call on one page, with your answers beside you.",
  },
  {
    id: "paper-lbo",
    label: "Build the paper LBO",
    detail: "Work out what the asking price returns.",
  },
  {
    id: "add-back",
    label: "Rule on the add-backs",
    detail: "Test the seller's adjustments against the evidence.",
  },
];

// Owns the practice session (timer included) so ticks re-render only this
// subtree and the interval dies with the route. Syncs the URL (companyId +
// optional ?scenario=) with the session, starting one on deep links, and says so
// when there is no such case.
export default function PracticeRoute({ generatedCompanies = [] }) {
  const session = usePracticeSession();
  const { selectedCompany, startPractice } = session;
  const { companyId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const scenarioId = searchParams.get("scenario");
  const activePracticeId = selectedCompany?._scenarioId || selectedCompany?.id;
  const targetPracticeId = scenarioId || companyId;

  const company = [...COMPANIES, ...generatedCompanies].find(c => c.id === companyId);

  useEffect(() => {
    if (!company || activePracticeId === targetPracticeId) return;

    if (scenarioId && !SCENARIOS.some(s => s.id === scenarioId && s.companyId === company.id)) {
      navigate(`/practice/${company.id}`, { replace: true });
      return;
    }

    startPractice(company, scenarioId || undefined);
  }, [activePracticeId, company, navigate, scenarioId, startPractice, targetPracticeId]);

  // An open case stays open even if it drops off the generated list meanwhile.
  if (!company && activePracticeId !== targetPracticeId) {
    return (
      <div className="text-center py-12">
        <p className="text-on-surface">There is no case at this address.</p>
        <Link
          to="/practice"
          className="inline-block mt-4 text-sm font-semibold text-primary underline underline-offset-2"
        >
          See all cases
        </Link>
      </div>
    );
  }
  if (!selectedCompany || activePracticeId !== targetPracticeId) return null;

  // The exercises use the base company's figures, which a scenario changes.
  const isBaseCase = !selectedCompany._scenarioId && !selectedCompany._generated;
  const debriefActions = isBaseCase
    ? DEBRIEF_EXERCISES.map((action) => {
        const { icon, path } = dealExercise(action.id);
        return { ...action, icon, onClick: ({ company }) => session.leaveDebrief(`${path}/${company.id}`) };
      })
    : undefined;

  return <PracticeScreen session={session} debriefActions={debriefActions} />;
}
