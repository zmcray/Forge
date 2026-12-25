import { useState } from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import { COMPANIES } from "../data/companies";
import { OPERATIONS_PROFILES } from "../data/companyOperations";
import { formatCurrency, formatDataPoint } from "../utils/format";
import useFocusOnChange from "../hooks/useFocusOnChange";
import useConsultProgress, { patchConsult, restartConsult } from "../hooks/useConsultProgress";
import DecompositionStage from "../components/consult/DecompositionStage";
import RankingStage from "../components/consult/RankingStage";

const STEPS = [
  { id: "decompose", label: "1. Map the operations" },
  { id: "rank", label: "2. Rank the opportunities" },
];

const TEXT_BUTTON = "text-xs uppercase tracking-widest text-on-surface-variant hover:text-on-surface py-1";

function RestartControl({ companyId }) {
  const [confirming, setConfirming] = useState(false);
  const buttonRef = useFocusOnChange(confirming);
  if (!confirming) {
    return (
      <button ref={buttonRef} onClick={() => setConfirming(true)} className={TEXT_BUTTON}>
        Restart exercise
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-3">
      <span className="text-xs text-on-surface-variant">Clear this attempt? Past scores are kept.</span>
      <button
        autoFocus
        onClick={() => {
          restartConsult(companyId);
          setConfirming(false);
        }}
        className={TEXT_BUTTON}
      >
        Yes, restart
      </button>
      <button onClick={() => setConfirming(false)} className={TEXT_BUTTON}>
        Keep it
      </button>
    </span>
  );
}

/**
 * The two-step consulting exercise for one company: decomposition (MCR-96)
 * flows into opportunity ranking (MCR-97). Progress is saved per company.
 */
export default function ConsultSession() {
  const { companyId } = useParams();
  const record = useConsultProgress().getRecord(companyId);

  const { stage, committed, rankScore } = record;
  const canRank = committed || rankScore !== null;
  const stageRef = useFocusOnChange(`${companyId}/${stage}/${canRank}`);

  const company = COMPANIES.find((c) => c.id === companyId);
  const profile = OPERATIONS_PROFILES[companyId];
  if (!company || !profile) return <Navigate to="/consult" replace />;

  const goTo = (id) => patchConsult(companyId, { stage: id });

  const is = company.incomeStatement;
  const latest = is.years.length - 1;
  const contextItems = [
    { label: "Revenue", value: formatCurrency(is.revenue[latest]) },
    { label: "COGS", value: formatCurrency(is.cogs[latest]) },
    { label: "SG&A", value: formatCurrency(is.sgaExpense[latest]) },
    { label: "Adj. EBITDA", value: formatDataPoint(company.keyMetrics.adjustedEbitda, "keyMetrics.adjustedEbitda") },
    { label: "Employees", value: company.keyMetrics.employeeCount },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <Link to="/consult" className={TEXT_BUTTON}>
        &larr; All companies
      </Link>
      <h1 className="text-2xl font-extrabold font-headline text-on-surface mt-2 mb-1">
        {company.name}
      </h1>
      <p className="text-sm text-on-surface-variant mb-2">{company.description}</p>
      <Link to={`/practice/${company.id}`} className="inline-block text-sm text-primary underline mb-4">
        Open the {company.name} practice case
      </Link>

      {/* Income-statement context strip: the cost lines the decomposition should map to */}
      <div className="flex flex-wrap gap-3 mb-6">
        {contextItems.map((item) => (
          <div key={item.label} className="bg-surface-container-lowest ghost-border rounded-lg px-4 py-2">
            <span className="block text-[10px] uppercase tracking-widest text-on-surface-variant">
              {item.label}
            </span>
            <span className="font-bold font-headline text-on-surface">{item.value}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <nav aria-label="Exercise steps" className="flex flex-wrap gap-2 text-[10px] uppercase tracking-widest">
          {STEPS.map((step) => (
            <button
              key={step.id}
              onClick={() => goTo(step.id)}
              disabled={step.id === "rank" && !canRank && stage !== "rank"}
              aria-current={stage === step.id ? "step" : undefined}
              className={`px-2.5 py-1.5 rounded-full uppercase tracking-widest disabled:cursor-not-allowed ${stage === step.id ? "bg-primary text-on-primary" : "bg-surface-container-high text-on-surface-variant"}`}
            >
              {step.label}
            </button>
          ))}
        </nav>
        {canRank && <RestartControl key={companyId} companyId={companyId} />}
      </div>

      <div
        ref={stageRef}
        tabIndex={-1}
        role="group"
        aria-label={STEPS.find((step) => step.id === stage)?.label}
        className="scroll-mt-20 rounded-xl"
      >
        {stage === "decompose" ? (
          <DecompositionStage
            key={companyId}
            company={company}
            operations={profile.operations}
            onComplete={() => goTo("rank")}
          />
        ) : (
          <RankingStage
            key={companyId}
            company={company}
            operations={profile.operations}
            aiOpportunities={profile.aiOpportunities}
            implementationContext={profile.implementationContext}
          />
        )}
      </div>
    </div>
  );
}
