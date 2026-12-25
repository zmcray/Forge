import { rateLimitResponse } from "./_lib/rateLimit.js";
import { getClient, readJsonObject, unauthorizedResponse } from "./_lib/anthropic.js";
import { buildMemoRequest, validateMemoGrade } from "./_lib/memoGrading.js";
import { memoCase } from "../src/data/memoCases.js";
import {
  MAX_SECTION_CHARS,
  MEMO_SECTIONS,
  RECOMMENDATIONS,
  isPriceAmount,
  normalizeMemo,
} from "../src/utils/memoFormat.js";

const MAX_ID_LENGTH = 100;

export const config = { maxDuration: 30 };

/** The name of the first bad field, or null. */
function invalidField({ companyId, memo }) {
  if (typeof companyId !== "string" || companyId.length > MAX_ID_LENGTH) return "companyId";
  if (!memoCase(companyId)) return "companyId";
  if (!memo || typeof memo !== "object" || Array.isArray(memo)) return "memo";
  if (typeof memo.recommendation !== "string") return "recommendation";
  if (!Object.hasOwn(RECOMMENDATIONS, memo.recommendation)) return "recommendation";
  for (const key of ["ebitda", "multiple", "ev"]) {
    // Only a pass may leave the price out.
    if (memo[key] === null && memo.recommendation === "pass") continue;
    if (!isPriceAmount(key, memo[key])) return key;
  }
  for (const { key } of MEMO_SECTIONS) {
    const text = memo.sections?.[key];
    if (typeof text !== "string" || !text.trim() || text.length > MAX_SECTION_CHARS) {
      return key;
    }
  }
  return null;
}

export async function POST(request) {
  // Best-effort per-instance rate limit; Vercel WAF is the stronger layer.
  const limited = rateLimitResponse(request);
  if (limited) return limited;

  const unauthorized = unauthorizedResponse(request);
  if (unauthorized) return unauthorized;

  const body = await readJsonObject(request);
  if (!body) {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const bad = invalidField(body);
  if (bad) {
    return Response.json({ error: `Invalid ${bad}` }, { status: 400 });
  }

  try {
    const memo = normalizeMemo(body.memo);
    const response = await getClient().messages.parse(
      buildMemoRequest({ companyId: body.companyId, memo }),
    );
    return Response.json(validateMemoGrade(response.parsed_output, memo));
  } catch (err) {
    console.error("Memo grading failed:", err);
    return Response.json({ error: "Grading unavailable" }, { status: 502 });
  }
}
