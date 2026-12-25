import { useNavigate } from "react-router-dom";
import { COMPANIES } from "../data/companies";
import { OPERATIONS_PROFILES } from "../data/companyOperations";
import { formatCurrency, getScoreChipClass } from "../utils/format";
import useConsultProgress, { consultStatus } from "../hooks/useConsultProgress";

const STATUS = {
  new: { label: "Not started", action: "Start exercise" },
  started: { label: "In progress", action: "Resume" },
  finished: { label: "Finished", action: "Review results" },
};

function ScoreChip({ label, score }) {
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getScoreChipClass(score)}`}>
      {label} {score}/5
    </span>
  );
}

/**
 * Consult entry: pick a company to map and rank. Minimal cards on purpose; the
 * financial deep-dive lives in Practice.
 */
export default function ConsultScreen() {
  const navigate = useNavigate();
  const { getRecord } = useConsultProgress();
  const companies = COMPANIES.filter((c) => OPERATIONS_PROFILES[c.id]);

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-extrabold font-headline text-on-surface mb-1">Consult</h1>
      <p className="text-sm text-on-surface-variant mb-6">
        This trains you to map how a company actually runs, then pick the three AI
        automation bets that would add the most EBITDA, committing before you see
        the answer.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((company) => {
          const record = getRecord(company.id);
          const status = STATUS[consultStatus(record)];
          return (
            <button
              key={company.id}
              onClick={() => navigate(`/consult/${company.id}`)}
              className="flex flex-col text-left bg-surface-container-lowest rounded-xl ghost-border p-5 hover:shadow-md transition-all duration-200 group"
            >
              <span className="text-[10px] uppercase tracking-widest text-on-surface-variant">
                {company.industry}
              </span>
              <h2 className="text-lg font-bold font-headline text-on-surface mt-1 mb-2">
                {company.name}
              </h2>
              <span className="flex items-center gap-3 text-xs text-on-surface-variant mb-3">
                <span>{formatCurrency(company.revenue)} revenue</span>
                <span>{OPERATIONS_PROFILES[company.id].operations.length} processes</span>
              </span>
              <span className="flex flex-wrap items-center gap-2 mb-4 mt-auto">
                <span className="text-xs font-semibold text-on-surface">{status.label}</span>
                {record.result && <ScoreChip label="Map" score={record.result.score} />}
                {record.committed && !record.result && (
                  <span className="text-xs text-on-surface-variant">Map not graded</span>
                )}
                {record.rankScore !== null && <ScoreChip label="Ranking" score={record.rankScore} />}
              </span>
              <span className="block w-full text-center py-2 rounded-lg text-[11px] uppercase tracking-widest font-semibold bg-surface-container-low text-on-surface-variant group-hover:bg-primary group-hover:text-on-primary transition-all duration-200">
                {status.action}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
