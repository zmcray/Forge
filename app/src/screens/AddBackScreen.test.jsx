// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { renderWithProviders } from "../test/renderWithProviders";
import AddBackScreen from "./AddBackScreen";
import { COMPANIES } from "../data/companies";
import { buildAddBackCase } from "../data/addBackCases";

const ID = "vitality-vet";
const schedule = buildAddBackCase(COMPANIES.find((c) => c.id === ID));

const open = (route = `/add-backs/${ID}`) =>
  renderWithProviders(
    <Routes>
      <Route path="/add-backs" element={<AddBackScreen />} />
      <Route path="/add-backs/:companyId" element={<AddBackScreen />} />
    </Routes>,
    { route },
  );

const scores = (key = "questions") =>
  (JSON.parse(localStorage.getItem("forge-data"))?.sessions ?? []).flatMap((s) => s[key] ?? []);
const bridgeRow = (title) => screen.getByRole("button", { name: title }).closest("tr");
const submitButton = () => screen.getByRole("button", { name: "Submit all rulings" });

/** Rule on every item, by default the way the answer key does. */
function ruleAll(overrides = {}) {
  for (const item of schedule.items) {
    fireEvent.click(screen.getByRole("button", { name: item.title }));
    const ruling = overrides[item.id] ?? item.ruling;
    const names = item.offSchedule
      ? { accept: /^No adjustment/, resize: /^Deduct/ }
      : { accept: /^Accept/, resize: /^Resize/, reject: /^Reject/ };
    fireEvent.click(screen.getByRole("radio", { name: names[ruling] }));
    if (ruling === "resize") {
      fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: String(Math.abs(item.supported)) } });
    }
  }
}

describe("AddBackScreen list", () => {
  beforeEach(() => localStorage.clear());

  it("links to all nine companies", () => {
    open("/add-backs");
    for (const { id, name } of COMPANIES) {
      expect(screen.getByRole("link", { name: new RegExp(name) })).toHaveAttribute("href", `/add-backs/${id}`);
    }
    expect(screen.getAllByText("Not started")).toHaveLength(9);
  });

  it("offers the list for an unknown company", () => {
    open("/add-backs/nobody");
    expect(screen.getByRole("alert")).toHaveTextContent("no schedule for that company");
    expect(screen.getAllByRole("link")).toHaveLength(9);
  });

  it.each(COMPANIES.map((c) => c.id))("opens %s", (id) => {
    open(`/add-backs/${id}`);
    expect(submitButton()).toBeDisabled();
  });
});

describe("AddBackScreen exercise", () => {
  beforeEach(() => localStorage.clear());

  it("moves the running bridge with each ruling", () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: "Owner perks" }));
    expect(screen.getByRole("heading", { name: "Owner perks" })).toHaveFocus();
    expect(within(bridgeRow("Owner perks")).getByText("To rule")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /^Accept/ }));
    expect(within(bridgeRow("Owner perks")).queryByText("To rule")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("1 of 6 ruled. Your adjusted EBITDA is $1.85M, a price of $12.95M");
  });

  it("needs a usable amount before a resize counts", () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: "Owner compensation" }));
    fireEvent.click(screen.getByRole("radio", { name: /^Resize/ }));
    const input = screen.getByLabelText(/^Amount/);
    fireEvent.change(input, { target: { value: "125" } });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("status")).toHaveTextContent("0 of 6 ruled");
    fireEvent.change(input, { target: { value: "0.125" } });
    expect(input).toHaveAttribute("aria-invalid", "false");
    expect(screen.getByRole("status")).toHaveTextContent("1 of 6 ruled");
  });

  it("shows no answer before the schedule is submitted", () => {
    open();
    ruleAll({ "one-time": "accept" });
    for (const item of schedule.items) {
      fireEvent.click(screen.getByRole("button", { name: item.title }));
      expect(document.body).not.toHaveTextContent(item.reason);
      expect(document.body).not.toHaveTextContent(item.lesson);
    }
    expect(screen.queryByText("Allowed too much")).toBeNull();
    expect(scores()).toHaveLength(0);
  });

  it("keeps rulings, amounts and reasons across a reload", () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: "Owner compensation" }));
    fireEvent.click(screen.getByRole("radio", { name: /^Resize/ }));
    fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: "0.12" } });
    fireEvent.change(screen.getByLabelText(/^Your reason/), { target: { value: "Group role" } });
    cleanup();
    open();
    fireEvent.click(screen.getByRole("button", { name: "Owner compensation" }));
    expect(screen.getByRole("radio", { name: /^Resize/ })).toBeChecked();
    expect(screen.getByLabelText(/^Amount/)).toHaveValue("0.12");
    expect(screen.getByLabelText(/^Your reason/)).toHaveValue("Group role");
  });

  it("scores a run once, even when submitted twice and reloaded", async () => {
    open();
    ruleAll();
    const button = submitButton();
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(scores()).toHaveLength(1));
    expect(scores()[0]).toMatchObject({
      type: "add-back", atomType: "add-back", atomId: `add-back-${ID}`, score: 5, delta: null, unit: null, band: null,
    });
    cleanup();
    open();
    expect(screen.getByRole("heading", { name: /earnings the evidence supports/ })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /pay/ })).toBeNull();
    expect(screen.getByText(/not a price to pay/)).toBeInTheDocument();
    expect(screen.getByText(/you made no dollar errors/)).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent("$0.0M wrong");
    expect(scores()).toHaveLength(1);
  });

  it("explains an overpayment and an underbid separately", async () => {
    open();
    ruleAll({ "one-time": "accept", "owner-perks": "reject" });
    fireEvent.click(submitButton());
    const title = await screen.findByRole("heading", { name: "You would overpay by $1.05M." });
    expect(title).toHaveFocus();
    expect(screen.getByText(/\$0\.3M of EBITDA, or \$2\.1M of price\. You would overpay/)).toBeInTheDocument();
    expect(screen.getByText(/\$0\.15M of EBITDA, or \$1\.05M of price\. Your bid is lower/)).toBeInTheDocument();
    expect(scores()[0].feedback.gaps).toHaveLength(2);
  });

  it("never reports an overpayment the item totals do not show", async () => {
    // High but inside its accepted range on one item, a little low on another.
    const inRange = schedule.items.find((item) => item.range && !item.offSchedule);
    const perks = schedule.items.find((item) => item.id === "owner-perks");
    const type = (title, amount) => {
      fireEvent.click(screen.getByRole("button", { name: title }));
      fireEvent.click(screen.getByRole("radio", { name: /^Resize/ }));
      fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: String(amount) } });
    };
    open();
    ruleAll();
    type(inRange.title, Math.max(...inRange.range));
    type(perks.title, perks.supported - 0.005);
    expect(Math.max(...inRange.range) - inRange.supported).toBeGreaterThan(0.005);
    fireEvent.click(submitButton());
    expect(await screen.findByRole("heading", { name: /^You would bid .* too low/ })).toBeInTheDocument();
    expect(screen.getByText(/would not overpay on any item/)).toBeInTheDocument();
    expect(screen.getByText(/inside an accepted range, so it is not counted/)).toBeInTheDocument();
  });

  it("asks before clearing, and keeps focus on the page either way", async () => {
    open();
    ruleAll({ "one-time": "accept" });
    fireEvent.click(submitButton());
    fireEvent.click(await screen.findByRole("button", { name: "Clear and try again" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep them" }));
    expect(screen.getByRole("button", { name: "Clear and try again" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Clear and try again" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, clear them" }));
    expect(screen.getByRole("group", { name: /Add-back rulings/ })).toHaveFocus();
  });

  it("lists the first score, with the latest beside it", async () => {
    open();
    ruleAll({ "one-time": "accept" });
    fireEvent.click(submitButton());
    await waitFor(() => expect(scores()).toHaveLength(1));
    const first = scores()[0].score;
    expect(first).toBeLessThan(5);
    fireEvent.click(screen.getByRole("button", { name: "Clear and try again" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, clear them" }));
    ruleAll();
    fireEvent.click(submitButton());
    await waitFor(() => expect(scores("retries")).toHaveLength(1));
    cleanup();
    open("/add-backs");
    const card = screen.getByRole("link", { name: /Vitality/ });
    expect(within(card).getByText(`${first}/5`)).toBeInTheDocument();
    expect(within(card).getByText("Latest 5/5")).toBeInTheDocument();
  });

  it("files a second try under retries", async () => {
    open();
    ruleAll();
    fireEvent.click(submitButton());
    fireEvent.click(await screen.findByRole("button", { name: "Clear and try again" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, clear them" }));
    expect(screen.getByRole("status")).toHaveTextContent("0 of 6 ruled");
    ruleAll({ "one-time": "accept" });
    fireEvent.click(submitButton());
    await waitFor(() => expect(scores("retries")).toHaveLength(1));
    expect(scores()).toHaveLength(1);
  });

  it("opens on corrupt saved data", () => {
    localStorage.setItem("forge-addbacks", JSON.stringify({ companies: { [ID]: { rulings: { "owner-perks": 7 }, score: "x" } } }));
    open();
    expect(submitButton()).toBeDisabled();
  });
});
