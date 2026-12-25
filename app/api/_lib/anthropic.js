// Shared plumbing for the LLM endpoints: env lookup, SDK client, request gate.
import Anthropic from "@anthropic-ai/sdk";

// Case-insensitive env lookup (Vercel dashboard may have non-standard casing)
function getEnv(name) {
  if (process.env[name]) return process.env[name];
  const lower = name.toLowerCase();
  const key = Object.keys(process.env).find((k) => k.toLowerCase() === lower);
  return key ? process.env[key] : undefined;
}

export function getClient() {
  return new Anthropic({ apiKey: getEnv("ANTHROPIC_API_KEY") });
}

/**
 * Optional shared-token gate, active only when FORGE_AUTH_TOKEN is set.
 * Obfuscation, not auth: the matching VITE_FORGE_AUTH_TOKEN ships in the public
 * client bundle. Exact match: client and server must agree on casing.
 * Returns a 401 Response, or null when the request may proceed.
 */
export function unauthorizedResponse(request) {
  const expected = process.env.FORGE_AUTH_TOKEN;
  if (!expected || request.headers.get("x-forge-token") === expected) return null;
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

/** The request body as a plain object, or null for anything else. */
export async function readJsonObject(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}
