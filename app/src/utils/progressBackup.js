/**
 * Export and import of all forge-* progress as one JSON file.
 * File shape: { app: "forge", kind: "progress-backup", version: 1, exportedAt,
 *               data: { [storageKey]: rawString } }
 * Values are the raw stored strings, so keys added later travel unchanged.
 */
import { isRecord } from "./normalizeRecordMap";

export const PRE_IMPORT_BACKUP_KEY = "forge-pre-import-backup";
const PREFIX = "forge-";
const MAX_CHARS = 5_000_000;

// Stores whose shape the app depends on; a file that breaks one is refused.
const SHAPES = {
  "forge-data": (v) => Array.isArray(v.sessions),
  "forge-srs": (v) => isRecord(v.atoms),
  "forge-drafts": (v) => isRecord(v.drafts),
  "forge-generated": (v) => Array.isArray(v.companies),
  "forge-concepts": (v) => isRecord(v.cards),
  "forge-levers": (v) => isRecord(v.levers),
  "forge-playbooks": (v) => isRecord(v.playbooks),
  "forge-bridge": (v) => isRecord(v.scenarios),
  "forge-compare": (v) => isRecord(v.comparisons),
  "forge-consult": (v) => isRecord(v.companies),
  "forge-lbo": (v) => isRecord(v.companies),
  "forge-addbacks": (v) => isRecord(v.companies),
  "forge-memo": (v) => isRecord(v.companies),
  "forge-notes": () => true,
  // Visits may be missing (the loader fills them in) but not malformed.
  "forge-learn-progress": (v) =>
    Array.isArray(v.completedExercises) && Array.isArray(v.visitedSubsections ?? []),
  "forge-quickscreen": (v) => Array.isArray(v.queue) && Array.isArray(v.results),
  "forge-onboarding": (v) => Array.isArray(v.softGateBypasses),
};

const isProgressKey = (key) => key.startsWith(PREFIX) && !key.endsWith("-backup");

function progressKeys() {
  return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(
    isProgressKey,
  );
}

export function exportProgress() {
  return {
    app: "forge",
    kind: "progress-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    data: Object.fromEntries(progressKeys().map((key) => [key, localStorage.getItem(key)])),
  };
}

function isValidEntry([key, raw]) {
  if (!isProgressKey(key) || typeof raw !== "string") return false;
  if (!(key in SHAPES)) return true;
  try {
    const value = JSON.parse(raw);
    return isRecord(value) && SHAPES[key](value);
  } catch {
    return false; // the caller reports the refusal
  }
}

/** Return the stored entries of a backup file, or throw a message fit for the user. */
export function parseBackup(text) {
  if (text.length > MAX_CHARS) throw new Error("That file is too large to be a Forge backup.");
  let file;
  try {
    file = JSON.parse(text);
  } catch (cause) {
    throw new Error("That file is not a Forge backup.", { cause });
  }
  if (file?.app !== "forge" || file.kind !== "progress-backup" || !isRecord(file.data)) {
    throw new Error("That file is not a Forge backup.");
  }
  if (file.version !== 1) throw new Error("That backup comes from a newer version of Forge.");
  const entries = Object.entries(file.data);
  if (entries.length === 0) throw new Error("That backup is empty.");
  const bad = entries.find((entry) => !isValidEntry(entry));
  if (bad) throw new Error(`That backup is damaged (${bad[0]}). Nothing was changed.`);
  return file.data;
}

function replaceProgress(data) {
  progressKeys().forEach((key) => localStorage.removeItem(key));
  Object.entries(data).forEach(([key, raw]) => localStorage.setItem(key, raw));
}

/**
 * Replace all progress with a backup file's. Validates first, then stores the
 * current progress under PRE_IMPORT_BACKUP_KEY; if any write fails, the previous
 * progress is put back. Reload the page afterwards: stores cache in memory.
 */
export function importProgress(text) {
  const data = parseBackup(text);
  const previous = exportProgress();
  try {
    localStorage.setItem(PRE_IMPORT_BACKUP_KEY, JSON.stringify(previous));
  } catch (cause) {
    throw new Error("Could not back up your current progress, so nothing was imported.", { cause });
  }
  try {
    replaceProgress(data);
  } catch (cause) {
    replaceProgress(previous.data);
    throw new Error("The browser could not store that backup. Your progress is unchanged.", { cause });
  }
}
