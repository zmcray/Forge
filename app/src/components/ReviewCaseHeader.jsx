import { useState } from "react";
import Icon from "./practice/Icon";
import StatementSheet from "./practice/StatementSheet";

const CHIP = "text-xs font-medium px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container";

/** Which company a review question is about, with its statements one press away. */
export default function ReviewCaseHeader({ company, headingRef }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("income");

  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h3 ref={headingRef} tabIndex={-1} className="text-lg font-bold text-on-surface scroll-mt-20">
            {company.name}
          </h3>
          <span className={CHIP}>{company.industry}</span>
          {company._scenarioName && <span className={CHIP}>Scenario: {company._scenarioName}</span>}
        </div>
        {company._scenarioDescription && (
          <p className="text-sm text-on-surface-variant mt-1 max-w-prose">{company._scenarioDescription}</p>
        )}
      </div>
      <button
        onClick={() => setOpen(true)}
        className="min-h-11 px-4 inline-flex items-center gap-1.5 text-sm font-semibold rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors"
      >
        <Icon name="table_chart" />
        Statements
      </button>
      {open && (
        <StatementSheet company={company} view={view} onViewChange={setView} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}
