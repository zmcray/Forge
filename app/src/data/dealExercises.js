/**
 * The longer deal exercises, each run on one company at `${path}/${companyId}`.
 * `path` alone lists the companies. One scored atom per run: `${type}-${companyId}`.
 */
export const DEAL_EXERCISES = [
  {
    type: "paper-lbo",
    path: "/lbo",
    title: "Paper LBO",
    description: "Build the returns from a blank page: sources and uses, debt paydown, exit, MOIC and IRR.",
    icon: "calculate",
    minutes: 15,
  },
  {
    type: "add-back",
    path: "/add-backs",
    title: "Add-back rulings",
    description: "Read the seller's evidence, rule on each add-back, and see what your EBITDA does to the price.",
    icon: "rule",
    minutes: 10,
  },
  {
    type: "ic-memo",
    path: "/memo",
    title: "IC memo",
    description: "Make the call on one page: price, thesis, risks, and what would change your mind.",
    icon: "edit_note",
    minutes: 20,
  },
];

export const dealExercise = (type) => DEAL_EXERCISES.find((e) => e.type === type);
export const dealAtomId = (type, companyId) => `${type}-${companyId}`;
