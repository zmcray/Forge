import { forgeFetch } from "./api";

// Just under the function's 30s limit, so a slow grade is not thrown away.
const TIMEOUT_MS = 28000;

/** Grade one memo. Payload: `{ companyId, memo }`; the server holds the rubric and the facts. */
export const gradeMemo = (payload) => forgeFetch("/api/memo", payload, { timeoutMs: TIMEOUT_MS });
