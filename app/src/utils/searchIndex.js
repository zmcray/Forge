/**
 * Search over cases, lessons, learn items and finance terms. Every item carries
 * the route it opens. Imports the full learn content, so keep callers lazy.
 */
import { DEAL_EXERCISES } from "../data/dealExercises";
import { COMPANIES } from "../data/companies";
import { LEARN_CONTENT } from "../data/learnContent";
import { CONCEPT_CARDS } from "../data/conceptCards";
import { VALUE_LEVERS } from "../data/valueLevers";
import { PLAYBOOKS } from "../data/playbooks";
import { BRIDGE_SCENARIOS } from "../data/valueBridge";
import { COMPARISONS } from "../data/comparisons";
import { formatCurrency } from "./format";

const lesson = (id) => `/learn/lesson/${id}`;
const text = (...parts) => parts.filter(Boolean).join(" ").toLowerCase();

// Terms people type, pointed at the lesson that teaches them.
const TERMS = [
  ["Gross Margin", "Gross profit / revenue", "s1a", "cogs profit"],
  ["Net Margin", "Net income / revenue", "s1b", "bottom line"],
  ["EBITDA", "Earnings before interest, taxes, depreciation and amortization", "s1c", "operating earnings"],
  ["Adjusted EBITDA", "EBITDA plus add-backs a buyer accepts", "s1d", "add-backs addbacks owner comp normalized"],
  ["DSO", "Days sales outstanding: receivables / revenue x 365", "s2b", "receivables ar collection days"],
  ["DIO", "Days inventory outstanding: inventory / COGS x 365", "s2b", "inventory days"],
  ["DPO", "Days payable outstanding: payables / COGS x 365", "s2b", "payables ap days"],
  ["Cash Conversion Cycle", "DSO + DIO - DPO", "s2b", "ccc working capital"],
  ["Net Working Capital", "Current operating assets less current operating liabilities", "s2b", "nwc peg"],
  ["Revenue Bridge", "Split growth into price, volume, new, lost and acquired revenue", "s3a", "growth decomposition organic acquired churn revenue quality walk"],
  ["Recurring Revenue", "Contracted or repeat revenue as a share of the total", "s3a", "contracts repeat retention"],
  ["Quality of Earnings", "Whether reported earnings will repeat", "s3e", "qoe proof of cash"],
  ["Leverage", "Total debt / adjusted EBITDA", "s3d", "debt ratio capital structure"],
  ["DSCR", "Cash available for debt service / debt service", "s4-debt", "debt service coverage covenant"],
  ["MOIC and IRR", "Money multiple and annual return", "s4-rtn", "returns multiple on invested capital"],
  ["Free Cash Flow", "Cash left after capex and working capital", "s4d", "fcf cash conversion"],
  ["Customer Concentration", "Top customer as a share of revenue", "s4e", "risk"],
  ["Valuation Multiple", "Enterprise value / adjusted EBITDA", "s4g", "ev/ebitda price enterprise value"],
  ["LOI", "Letter of intent: price, terms and exclusivity", "s5b", "letter of intent exclusivity re-trade"],
];

function buildStaticItems() {
  const items = TERMS.map(([title, subtitle, id, extra]) => ({
    type: "term", title, subtitle, route: lesson(id), icon: "functions", body: text(title, subtitle, extra),
  }));
  for (const section of LEARN_CONTENT) {
    for (const sub of section.subsections) {
      const blocks = (sub.blocks || []).filter((b) => b.type === "text").map((b) => b.content);
      items.push({
        type: "lesson", title: sub.title, subtitle: section.title, route: lesson(sub.id), icon: "menu_book",
        body: text(sub.title, section.title, ...(sub.skillTags || []), ...blocks),
      });
    }
  }
  for (const { title, description, path, icon } of DEAL_EXERCISES) {
    items.push({ type: "exercise", title, subtitle: description, route: path, icon, body: text(title, description) });
  }
  const learnItems = [
    [CONCEPT_CARDS, "concept", "Concept card", "concepts", "lightbulb"],
    [VALUE_LEVERS, "lever", "Value lever", "levers", "tune"],
    [BRIDGE_SCENARIOS, "bridge", "Value bridge", "bridge", "stacked_bar_chart"],
    [PLAYBOOKS, "playbook", "Playbook", "playbooks", "assignment"],
    [COMPARISONS, "compare", "Comparison", "compare", "compare_arrows"],
  ];
  for (const [list, type, label, path, icon] of learnItems) {
    for (const item of list) {
      const title = item.title || item.label || item.name;
      items.push({
        type, title, subtitle: item.subtitle || item.thesis || label, route: `/learn/${path}/${item.id}`, icon,
        body: text(title, label, item.subtitle, item.thesis, item.description, item.category),
      });
    }
  }
  return items;
}

const caseItem = (company) => ({
  type: "case",
  title: company.name,
  subtitle: `${company.industry} · ${formatCurrency(company.revenue)} revenue`,
  route: `/practice/${company.id}`,
  icon: "domain",
  body: text(company.name, company.industry, company.id, company.description, company.context),
});

let staticItems;

export function buildSearchIndex(generatedCompanies = []) {
  staticItems ??= buildStaticItems();
  return [...[...COMPANIES, ...generatedCompanies].map(caseItem), ...staticItems];
}

function rank(item, query, words) {
  const title = item.title.toLowerCase();
  const titleHits = words.filter((w) => title.includes(w)).length;
  const bodyHits = words.filter((w) => item.body.includes(w)).length;
  if (bodyHits + titleHits === 0) return 0;
  const complete = bodyHits === words.length ? 100 : 0; // every word beats some words
  return (
    complete +
    (title === query ? 60 : 0) +
    (title.includes(query) ? 40 : 0) +
    (item.body.includes(query) ? 15 : 0) +
    titleHits * 10 +
    bodyHits
  );
}

/** Best matches first. Results missing a word only appear when nothing has them all. */
export function searchItems(index, input, limit = 8) {
  const query = input.trim().toLowerCase();
  if (!query) return index.slice(0, limit);
  const words = query.split(/\s+/);
  const scored = index
    .map((item) => ({ item, score: rank(item, query, words) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
  const complete = scored.filter(({ score }) => score >= 100);
  return (complete.length > 0 ? complete : scored).slice(0, limit).map(({ item }) => item);
}
