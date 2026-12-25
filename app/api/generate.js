import { rateLimitResponse } from "./_lib/rateLimit.js";
import { getClient, unauthorizedResponse } from "./_lib/anthropic.js";
import { CompanySchema, SYSTEM_PROMPT, USER_PROMPT } from "./_lib/companySchema.js";
import {
  checkCompanyConsistency,
  deriveMetrics,
  normalizeCompany,
  validateCompany,
} from "./_lib/companyValidation.js";

export { checkCompanyConsistency, checkCompanyStructure } from "./_lib/companyValidation.js";

const MAX_ATTEMPTS = 2;
// All attempts must finish inside maxDuration, or a usable first result is lost
// with the function. SDK retries are off for the same reason.
const DEADLINE_MS = 55_000;
const ATTEMPT_TIMEOUT_MS = 45_000;
const MIN_ATTEMPT_MS = 15_000;

export const config = { maxDuration: 60 };

export async function POST(request) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  // Best-effort per-instance rate limit; Vercel WAF is the stronger layer.
  // Generation is the most expensive call (8K tokens), so use a tighter budget.
  const limited = rateLimitResponse(request, { limit: 5 });
  if (limited) return limited;

  const unauthorized = unauthorizedResponse(request);
  if (unauthorized) return unauthorized;

  try {
    const company = await generateWithRetry();
    return Response.json(company);
  } catch (err) {
    console.error("[api/generate] Generation failed:", err.message);
    return Response.json({ error: "Generation failed. Try again." }, { status: 502 });
  }
}

async function generateWithRetry() {
  const startedAt = Date.now();
  let best = null;
  let lastError = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const remaining = DEADLINE_MS - (Date.now() - startedAt);
    if (remaining < MIN_ATTEMPT_MS) break;
    try {
      const normalized = normalizeCompany(
        await requestCompany(Math.min(ATTEMPT_TIMEOUT_MS, remaining))
      );

      const errors = validateCompany(normalized);
      if (errors.length > 0) {
        lastError = new Error(`Generated company failed validation: ${errors.join("; ")}`);
        continue;
      }

      const warnings = checkCompanyConsistency(normalized);
      const company = deriveMetrics(normalized);
      if (warnings.length === 0) return company;
      if (!best || warnings.length <= best._warnings.length) {
        best = { ...company, _warnings: warnings };
      }
    } catch (err) {
      lastError = err;
    }
  }

  if (best) return best;
  throw lastError || new Error("Generation produced no usable company");
}

// We request plain JSON and parse it ourselves rather than using strict
// structured outputs (output_config.format): the full CompanySchema compiles to
// a grammar too large for the structured-output engine ("compiled grammar is too
// large"). The schema is still handed to the model as the contract, and
// companyValidation checks the result.
async function requestCompany(timeout) {
  const message = await getClient().messages.create(
    {
      // Haiku 4.5: fast, same model /api/evaluate uses. Sonnet 4.6 produced richer
      // companies but took ~50s, intermittently exceeding the function timeout.
      model: "claude-haiku-4-5",
      max_tokens: 8192,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `${USER_PROMPT}

Return ONLY a JSON object that conforms to this JSON Schema. No markdown, no code fences, no commentary:
${JSON.stringify(CompanySchema)}`,
        },
      ],
    },
    { timeout, maxRetries: 0 }
  );

  return parseCompanyResponse(message);
}

function parseCompanyResponse(message) {
  const text = (message.content || [])
    .filter(block => block.type === "text")
    .map(block => block.text)
    .join("")
    .trim();

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end < start) {
    throw new Error("No JSON object found in model response");
  }

  return JSON.parse(text.slice(start, end + 1));
}
