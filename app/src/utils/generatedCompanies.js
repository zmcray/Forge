/**
 * AI-generated companies, persisted so a reload or deep link can reopen them.
 * Newest first, capped: each profile is a few kilobytes.
 */
import { createStore } from "../hooks/progressStore";
import { isRecord } from "./normalizeRecordMap";
import { loadJSON, saveJSON } from "./storage";

export const GENERATED_STORAGE_KEY = "forge-generated";
export const GENERATED_CAP = 10;

/** Enough shape for the practice screen to render it without crashing. */
export const isCompanyProfile = (c) =>
  isRecord(c) &&
  typeof c.id === "string" &&
  typeof c.name === "string" &&
  [c.incomeStatement, c.balanceSheet, c.keyMetrics].every(isRecord) &&
  [c.questions, c.redFlags, c.greenFlags].every(Array.isArray);

export function loadGeneratedCompanies() {
  const parsed = loadJSON(GENERATED_STORAGE_KEY, {
    validate: (data) => isRecord(data) && Array.isArray(data.companies),
    fallback: { companies: [] },
  });
  return parsed.companies.filter(isCompanyProfile);
}

export const generatedStore = createStore({
  key: GENERATED_STORAGE_KEY,
  load: () => ({ version: 1, companies: loadGeneratedCompanies() }),
  save: (data) => saveJSON(GENERATED_STORAGE_KEY, data),
});

export const addGeneratedCompany = (company) =>
  generatedStore.setState((prev) => ({
    version: 1,
    companies: [company, ...prev.companies.filter((c) => c.id !== company.id)].slice(0, GENERATED_CAP),
  }));
