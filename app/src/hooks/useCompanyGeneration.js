import { useSyncExternalStore } from "react";
import { getGeneration, startGeneration, subscribe } from "../utils/generationRunner";

/** The one case generation job, shared by every screen: { status, company, error, generate }. */
export default function useCompanyGeneration() {
  const job = useSyncExternalStore(subscribe, getGeneration);
  return { ...job, generate: startGeneration };
}
