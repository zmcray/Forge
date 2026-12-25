import { QUESTION_TYPES } from "../../data/questionTypes";
import Icon from "./Icon";

const ROW = "w-full text-left flex items-center gap-3 rounded-lg p-3 transition-colors";
const SECONDARY = `${ROW} border border-outline-variant text-on-surface hover:bg-surface-container-low`;
const PRIMARY = `${ROW} bg-primary text-on-primary hover:opacity-90`;

function Step({ icon, label, detail, primary, ...props }) {
  return (
    <button {...props} className={`${primary ? PRIMARY : SECONDARY} disabled:opacity-50`}>
      <Icon name={icon} size="lg" />
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        {detail && <span className="block text-xs mt-0.5">{detail}</span>}
      </span>
    </button>
  );
}

function nextCaseDetail({ company, weakest, unattempted }) {
  const parts = [company.industry];
  if (weakest) {
    parts.push(`Trains your weakest type, ${QUESTION_TYPES[weakest.type].label} (${weakest.avg.toFixed(1)}/5).`);
  } else if (unattempted) {
    parts.push("You have not tried this case yet.");
  }
  return parts.join(". ");
}

export default function DebriefNextSteps({ missCount, onRetryMisses, nextCase, onNextCase, actions, context }) {
  const canRetry = missCount > 0 && onRetryMisses;
  if (!canRetry && !nextCase && actions.length === 0) return null;
  return (
    <section aria-label="What to do next">
      <h3 className="text-sm font-bold mb-2">What to do next</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {canRetry && (
          <Step
            primary
            icon="replay"
            label={missCount === 1 ? "Retry the miss" : `Retry the ${missCount} misses`}
            detail="Practice only. Your first scores stand."
            onClick={onRetryMisses}
          />
        )}
        {nextCase && (
          <Step
            primary={!canRetry}
            icon="arrow_forward"
            label={`Next case: ${nextCase.company.name}`}
            detail={nextCaseDetail(nextCase)}
            onClick={onNextCase}
          />
        )}
        {actions.map(({ id, label, detail, icon = "edit_document", onClick, disabled }) => (
          <Step
            key={id}
            icon={icon}
            label={label}
            detail={detail}
            disabled={disabled}
            onClick={() => onClick(context)}
          />
        ))}
      </div>
    </section>
  );
}
