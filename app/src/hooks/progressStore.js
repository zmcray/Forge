import { useSyncExternalStore } from "react";
import { isRecord, stripNonRecords } from "../utils/normalizeRecordMap";
import { hasSaveFailed, loadJSON, saveJSON } from "../utils/storage";

/**
 * Module-level shared store over a localStorage key.
 *
 * Every hook instance backed by the same store shares one state snapshot and
 * re-renders on any write, killing the per-instance-useState class of bugs:
 * stale copies (App.jsx home screen) and lost writes (useNotes full-object
 * saves clobbering another instance's notes).
 *
 * Load is lazy (first snapshot read) and invalidated when the last subscriber
 * unmounts, so tests that reset localStorage between renders get a fresh read.
 *
 * Every write re-reads storage first, and `storage` events refresh subscribers,
 * so a second tab cannot overwrite this one's records with a stale copy. With no
 * subscriber nobody hears those events, so reads compare the stored text under
 * `key` with the text the snapshot came from, and reload when it differs.
 */
export function createStore({ load, save, key }) {
  let state;
  let loaded = false;
  let raw = null; // the stored text behind `state`
  const listeners = new Set();

  const readRaw = () => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null; // storage is blocked: load() reports it, and memory is all there is
    }
  };

  // After a failed write storage is behind memory, so memory wins.
  const isStale = () => listeners.size === 0 && !hasSaveFailed() && readRaw() !== raw;

  const getSnapshot = () => {
    if (!loaded || isStale()) {
      state = load();
      raw = readRaw();
      loaded = true;
    }
    return state;
  };

  const notify = () => listeners.forEach((listener) => listener());

  const onStorage = (event) => {
    if (event.key !== null && event.key !== key) return;
    loaded = false;
    notify();
  };

  const setState = (updater) => {
    // After a failed write storage is behind memory, so memory wins.
    const prev = loaded && hasSaveFailed() ? state : load();
    const next = typeof updater === "function" ? updater(prev) : updater;
    if (next === prev) {
      // No save, but keep what the re-read found: callers read it straight back.
      if (loaded && JSON.stringify(prev) !== JSON.stringify(state)) {
        state = prev;
        raw = readRaw();
        notify();
      }
      return;
    }
    state = next;
    loaded = true;
    save(next);
    raw = readRaw();
    notify();
  };

  const subscribe = (listener) => {
    if (listeners.size === 0) {
      if (loaded && isStale()) loaded = false;
      window.addEventListener("storage", onStorage);
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      // Reload from storage on next mount once nobody is watching.
      if (listeners.size === 0) {
        loaded = false;
        window.removeEventListener("storage", onStorage);
      }
    };
  };

  return { getSnapshot, setState, subscribe };
}

/** Subscribe a component to a store created by createStore. */
export function useStore(store) {
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}

/**
 * Store specialized for the entity-progress shape shared by the concept,
 * lever, playbook, and bridge hooks: `{ [containerKey]: { [id]: record } }`
 * persisted under storageKey, with corrupt shapes collapsing to the default
 * and garbage inner values stripped once at load (see normalizeRecordMap).
 */
export function createProgressStore({ storageKey, containerKey }) {
  const DEFAULT_STATE = { [containerKey]: {} };

  const load = () => {
    const parsed = loadJSON(storageKey, {
      validate: (data) => isRecord(data) && isRecord(data[containerKey]),
      fallback: DEFAULT_STATE,
    });
    if (parsed === DEFAULT_STATE) return DEFAULT_STATE;
    // Null/garbage inner values crash count consumers; strip once at load.
    return { ...parsed, [containerKey]: stripNonRecords(parsed[containerKey]) };
  };

  const save = (data) => saveJSON(storageKey, data);

  const store = createStore({ load, save, key: storageKey });

  const getRecords = (snapshot) =>
    isRecord(snapshot?.[containerKey]) ? snapshot[containerKey] : {};

  /** Merge a patch (object, or function of the existing record) into one record. */
  const patchRecord = (id, patch) => {
    store.setState((prev) => {
      const records = getRecords(prev);
      const existing = isRecord(records[id]) ? records[id] : {};
      const changes = typeof patch === "function" ? patch(existing) : patch;
      return {
        ...prev,
        [containerKey]: { ...records, [id]: { ...existing, ...changes } },
      };
    });
  };

  return { ...store, getRecords, patchRecord };
}
