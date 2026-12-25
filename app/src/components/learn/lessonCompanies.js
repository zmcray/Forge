import { LEARN_CONTENT } from "../../data/learnContent";

// Lessons whose exercise names a deal but shows no company data block.
const NAMED_IN_EXERCISE = {
  s5a: ["summit-hvac"],
  s5b: ["coastal-foods"],
  s5c: ["precision-manufacturing"],
  s5d: ["bright-dental"],
};
// The section 1 formulas are built from this company's P&L.
const FORMULA_COMPANY = "summit-hvac";

/** Companies to practise a lesson on: the last two it showed, latest first. */
export function lessonCompanyIds(subsection) {
  const shown = subsection.blocks.filter((b) => b.type === "companyData").map((b) => b.companyId);
  if (shown.length > 0) return [...new Set(shown.reverse())].slice(0, 2);
  return NAMED_IN_EXERCISE[subsection.id] ?? [FORMULA_COMPANY];
}

export const ALL_LESSONS = LEARN_CONTENT.flatMap((section) => section.subsections);
export const lessonPath = (subsectionId) => `/learn/lesson/${subsectionId}`;
