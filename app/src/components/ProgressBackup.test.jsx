// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ProgressBackup from "./ProgressBackup";
import SaveWarning from "./SaveWarning";
import { resetSaveFailure, saveJSON } from "../utils/storage";

const upload = (text) =>
  fireEvent.change(screen.getByLabelText("Progress backup file"), {
    target: { files: [{ text: () => Promise.resolve(text) }] },
  });

const backup = JSON.stringify({
  app: "forge", kind: "progress-backup", version: 1, data: { "forge-theme": "dark" },
});

beforeEach(() => {
  localStorage.clear();
  resetSaveFailure();
});

describe("ProgressBackup", () => {
  it("imports a confirmed file and reports to the caller", async () => {
    vi.stubGlobal("confirm", vi.fn(() => true));
    const onImported = vi.fn();
    render(<ProgressBackup onImported={onImported} />);
    upload(backup);
    await waitFor(() => expect(onImported).toHaveBeenCalled());
    expect(localStorage.getItem("forge-theme")).toBe("dark");
    vi.unstubAllGlobals();
  });

  it("shows why an invalid file was refused", async () => {
    render(<ProgressBackup onImported={vi.fn()} />);
    upload("nope");
    expect(await screen.findByRole("alert")).toHaveTextContent(/not a Forge backup/i);
  });
});

describe("SaveWarning", () => {
  it("appears when a save fails and stays gone once dismissed", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    render(<SaveWarning />);
    expect(screen.queryByRole("alert")).toBeNull();
    saveJSON("forge-data", {});
    expect(await screen.findByRole("alert")).toHaveTextContent(/not being saved/i);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    saveJSON("forge-data", {});
    expect(screen.queryByRole("alert")).toBeNull();
    spy.mockRestore();
  });
});
