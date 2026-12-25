import { Link } from "react-router-dom";
import { COMPANIES } from "../../data/companies";
import { QUESTION_TYPES } from "../../data/questionTypes";

/**
 * The step after every Learn item: open the case it was about. `links`
 * ([{ companyId, questionId }]) names the questions that use the same skill.
 */
export default function PracticeOn({ companyIds, links = [] }) {
  const companies = [...new Set(companyIds)]
    .map((id) => COMPANIES.find((c) => c.id === id))
    .filter(Boolean);
  if (companies.length === 0) return null;

  const skillsFor = (company) => {
    const labels = links
      .map(({ questionId }) => company.questions.find((q) => q.id === questionId))
      .filter(Boolean)
      .map((q) => QUESTION_TYPES[q.type].label);
    return [...new Set(labels)].join(", ");
  };

  return (
    <nav aria-label="Practice on a case" className="mt-8 mb-6 grid gap-3 sm:grid-cols-2">
      {companies.map((company) => (
        <Link
          key={company.id}
          to={`/practice/${company.id}`}
          className="flex items-center gap-3 rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-3 hover:bg-surface-container-high transition-colors"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-primary">
            analytics
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-on-surface">
              Practice this on {company.name}
            </span>
            <span className="block text-xs text-on-surface-variant">
              {skillsFor(company) || company.industry}
            </span>
          </span>
        </Link>
      ))}
    </nav>
  );
}
