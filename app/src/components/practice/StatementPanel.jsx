import FinancialTable from "../FinancialTable";
import Icon from "./Icon";

const VIEWS = [
  ["income", "Income"],
  ["balance", "Balance sheet"],
  ["cashflow", "Cash flow"],
  ["metrics", "Key metrics"],
];

const FLAG_STYLES = {
  red: { title: "Red flags", icon: "warning", tone: "text-error" },
  green: { title: "Positive signals", icon: "check_circle", tone: "text-success" },
};

function FlagList({ kind, flags }) {
  const { title, icon, tone } = FLAG_STYLES[kind];
  return (
    <section>
      <h3 className="text-xs font-semibold text-on-surface mb-2">{title}</h3>
      <ul className="space-y-2">
        {flags.map((flag) => (
          <li key={flag} className="text-xs text-on-surface-variant flex gap-2">
            <Icon name={icon} size="sm" className={tone} />
            <span className="min-w-0">{flag}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Statement tabs over one scroll area, with the case signals underneath. */
export default function StatementPanel({ company, view, onViewChange }) {
  return (
    <div className="flex flex-col min-h-0 flex-1">
      <div role="group" aria-label="Statement" className="flex shrink-0 border-b border-outline-variant/50">
        {VIEWS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => onViewChange(key)}
            aria-pressed={view === key}
            className={`flex-1 min-h-11 px-1 text-xs font-semibold border-b-2 transition-colors ${view === key ? "border-primary text-on-surface" : "border-transparent text-on-surface-variant hover:text-on-surface"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="region"
        aria-label={`${company.name} financials`}
        tabIndex={0}
        className="@container flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        <FinancialTable company={company} view={view} />
        <div className="grid gap-5 @lg:grid-cols-2 mt-5 pt-4 border-t border-outline-variant/50">
          <FlagList kind="red" flags={company.redFlags} />
          <FlagList kind="green" flags={company.greenFlags} />
        </div>
      </div>
    </div>
  );
}
