const CHIP = "text-xs font-medium px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container";

export default function CaseHeader({ company }) {
  return (
    <header className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h1 className="text-xl font-bold font-headline text-on-surface">{company.name}</h1>
        <span className={CHIP}>{company.industry}</span>
        {company._scenarioName && <span className={CHIP}>Scenario: {company._scenarioName}</span>}
      </div>
      <p className="text-sm text-on-surface-variant mt-1 max-w-prose">{company.context}</p>
      {company._scenarioDescription && (
        <p className="text-sm text-on-surface mt-2 bg-secondary-container/50 rounded-lg px-3 py-2 max-w-prose">
          {company._scenarioDescription}
        </p>
      )}
    </header>
  );
}
