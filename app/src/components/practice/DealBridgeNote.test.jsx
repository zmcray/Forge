// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { dealBridge } from "../../data/dealBridge";
import { buildAddBackCase } from "../../data/addBackCases";
import { COMPANIES } from "../../data/companies";
import AddBackScreen from "../../screens/AddBackScreen";
import LboScreen from "../../screens/LboScreen";
import MemoScreen from "../../screens/MemoScreen";
import { renderWithProviders } from "../../test/renderWithProviders";
import { MEMO_SECTIONS } from "../../utils/memoFormat";
import { STAGES } from "../../utils/lboLines";

const ID = "summit-hvac";
const TITLE = /fit together/;

const open = (path, Screen) =>
  renderWithProviders(
    <Routes><Route path={`${path}/:companyId`} element={<Screen />} /></Routes>,
    { route: `${path}/${ID}` },
  );
const seed = (key, record) => localStorage.setItem(key, JSON.stringify({ companies: { [ID]: record } }));

const lines = Object.fromEntries(STAGES.flatMap((s) => s.lines).map((line) => [line.id, "1"]));
const lbo = { runId: "r", started: true, inputs: lines, verdict: { decision: "yes", driver: "debtPaydown" }, recorded: true };
const { items } = buildAddBackCase(COMPANIES.find((c) => c.id === ID));
const rulings = Object.fromEntries(items.map((i) => [i.id, { ruling: "accept" }]));
const memo = {
  recommendation: "proceed", multiple: 6, ebitda: 5.5, ev: 33,
  sections: Object.fromEntries(MEMO_SECTIONS.map(({ key }) => [key, "Priced on the clean EBITDA figure."])),
};

const CASES = [
  ["LBO", "/lbo", LboScreen, "forge-lbo",
    { ...lbo, stage: 3, committed: 3 }, { ...lbo, stage: 4, committed: 4, score: 1 }],
  ["add-backs", "/add-backs", AddBackScreen, "forge-addbacks",
    { rulings }, { rulings, score: 1 }],
  ["memo", "/memo", MemoScreen, "forge-memo",
    { phase: "write", memo }, { phase: "done", runId: "r", memo, score: 3 }],
];

beforeEach(() => localStorage.clear());
afterEach(cleanup);

it.each(CASES)("%s: shown only after the learner commits", (_, path, Screen, key, before, after) => {
  seed(key, before);
  open(path, Screen);
  expect(screen.queryByText(TITLE)).toBeNull();
  cleanup();
  seed(key, after);
  open(path, Screen);
  expect(screen.getByText(TITLE).closest("details")).not.toHaveAttribute("open");
  expect(screen.getByText(dealBridge(ID))).toBeInTheDocument();
  const walk = screen.getByRole("table", { name: /seller's EBITDA/ });
  expect(walk).toHaveTextContent("Seller's adjusted EBITDA$5.5M");
  expect(walk).toHaveTextContent("Supported EBITDA$7.01M");
});
