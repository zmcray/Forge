// @vitest-environment node
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

// Vercel runs these handlers in plain Node, which rejects extensionless
// relative imports. Vite and Vitest resolve them, so only a real Node process
// catches an import that would take the endpoint down in production.
const apiDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../api");
const handlers = readdirSync(apiDir).filter((file) => file.endsWith(".js"));

describe("API handlers load in plain Node", () => {
  it("finds the handlers", () => {
    expect(handlers).toEqual(expect.arrayContaining(["chat.js", "evaluate.js", "generate.js", "memo.js"]));
  });

  it.each(handlers)("%s", (file) => {
    const url = pathToFileURL(resolve(apiDir, file)).href;
    const script = `const m = await import(${JSON.stringify(url)}); process.stdout.write(typeof m.POST);`;
    const out = execFileSync(process.execPath, ["--input-type=module", "-e", script], {
      encoding: "utf8",
    });
    expect(out).toBe("function");
  });
});
