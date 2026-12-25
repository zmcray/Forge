/**
 * How much of the first year's plan landed. `year1VsPlan` is measured against
 * the Year 1 plan-case EBITDA uplift, not the three-year plan (playbooks.js).
 */
export default function GoldenYearPanel({ analysis }) {
  const stats = [
    { label: "Year 1 EBITDA uplift", value: analysis.year1Ebitda },
    { label: "Share of the Year 1 plan achieved", value: analysis.year1VsPlan },
  ];

  return (
    <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-4 sm:p-5 mb-6">
      <h3 className="text-sm font-bold text-on-surface mb-3 flex items-center gap-2">
        <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-primary">
          star
        </span>
        Golden Year Analysis
      </h3>
      <div className="grid grid-cols-2 gap-4 mb-3">
        {stats.map(({ label, value }) => (
          <div key={label}>
            <p className="text-xs text-on-surface-variant">{label}</p>
            <p className="text-lg font-bold text-on-surface">{value}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-on-surface-variant leading-snug">{analysis.assessment}</p>
    </section>
  );
}
