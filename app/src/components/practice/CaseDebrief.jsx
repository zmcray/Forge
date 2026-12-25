import { COMPANIES } from "../../data/companies";
import { useScoringState } from "../../contexts/ScoringContext";
import SessionSummary from "../SessionSummary";
import { recommendNextCase } from "./nextCase";

/** Connects the practice session to the debrief. `actions`: see SessionSummary. */
export default function CaseDebrief({ session, actions }) {
  const { scoresByType, attemptedCompanyIds } = useScoringState();
  const { selectedCompany, entries, sessionQuestions, timer } = session;
  const nextCase = recommendNextCase({
    companies: COMPANIES,
    currentId: selectedCompany.id,
    attemptedIds: attemptedCompanyIds,
    scoresByType,
  });

  return (
    <SessionSummary
      company={selectedCompany}
      questions={sessionQuestions}
      entries={entries}
      elapsedMinutes={timer.elapsedMinutes}
      onClose={() => session.leaveDebrief()}
      onOpenQuestion={session.openQuestion}
      onRetryMisses={session.retryMisses}
      nextCase={nextCase}
      onNextCase={() => session.leaveDebrief(`/practice/${nextCase.company.id}`)}
      actions={actions}
    />
  );
}
