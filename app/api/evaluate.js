import { rateLimitResponse } from "./_lib/rateLimit.js";
import { getClient, readJsonObject, unauthorizedResponse } from "./_lib/anthropic.js";
import { buildGradeRequest, validateFeedback } from "./_lib/grading.js";

// Written answers only: concept cards also ask for worked adjustment and
// valuation answers in prose.
const VALID_TYPES = ["risk", "diagnostic", "thesis", "adjustment", "valuation"];
const MAX_FIELD_LENGTH = 5000;
// buildCompanyContext produces ~60 chars ("Name (industry, $XM revenue)");
// 500 is generous headroom while still blocking prompt-stuffing abuse.
const MAX_CONTEXT_LENGTH = 500;
const MAX_ID_LENGTH = 100;

export const config = { maxDuration: 30 };

const isText = (value, max) => typeof value === "string" && value.length <= max;

/** The name of the first bad field, or null. */
function invalidField(body) {
  for (const key of ["userAnswer", "modelAnswer", "questionText"]) {
    if (!body[key] || !isText(body[key], MAX_FIELD_LENGTH)) return key;
  }
  const { companyContext, companyId, scenarioId, companyFacts } = body;
  if (companyContext !== undefined && !isText(companyContext, MAX_CONTEXT_LENGTH)) {
    return "companyContext";
  }
  if (companyId !== undefined && !isText(companyId, MAX_ID_LENGTH)) return "companyId";
  if (scenarioId !== undefined && !isText(scenarioId, MAX_ID_LENGTH)) return "scenarioId";
  // Contents are whitelisted field by field when the fact sheet is built.
  if (companyFacts !== undefined && (!companyFacts || typeof companyFacts !== "object")) {
    return "companyFacts";
  }
  return VALID_TYPES.includes(body.questionType) ? null : "questionType";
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
    const response = await getClient().messages.parse(buildGradeRequest(body));
    return Response.json(validateFeedback(response.parsed_output));
  } catch (err) {
    console.error("Evaluation failed:", err);
    return Response.json({ error: "Evaluation unavailable" }, { status: 502 });
  }
}
