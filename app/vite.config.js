import { readFileSync } from "fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Load .env into process.env for server-side API plugin
try {
  const env = readFileSync(".env", "utf-8");
  for (const line of env.split("\n")) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2] || "";
    }
  }
} catch {}

function apiDevPlugin() {
  return {
    name: "forge-api-dev",
    configureServer(server) {
      const graders = {
        "/api/evaluate": () => import("./api/evaluate.js"),
        "/api/memo": () => import("./api/memo.js"),
      };
      for (const [path, load] of Object.entries(graders)) server.middlewares.use(path, async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        let body;
        try {
          body = JSON.parse(Buffer.concat(chunks).toString());
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: "Invalid JSON" }));
          return;
        }

        // Dynamically import the handler to avoid bundling the SDK
        try {
          const { POST } = await load();
          const request = new Request(`http://localhost${path}`, {
            method: "POST",
            headers: { "content-type": "application/json", ...Object.fromEntries(
              Object.entries(req.headers).filter(([k]) => k.startsWith("x-"))
            )},
            body: JSON.stringify(body),
          });
          const response = await POST(request);
          res.statusCode = response.status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(await response.json()));
        } catch (err) {
          console.error(`[${path}] Dev handler error:`, err.message);
          res.statusCode = 502;
          res.end(JSON.stringify({ error: "Evaluation unavailable" }));
        }
      });

      server.middlewares.use("/api/generate", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        let body = {};
        if (chunks.length > 0) {
          try {
            body = JSON.parse(Buffer.concat(chunks).toString());
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Invalid JSON" }));
            return;
          }
        }

        try {
          const { POST } = await import("./api/generate.js");
          const request = new Request("http://localhost/api/generate", {
            method: "POST",
            headers: { "content-type": "application/json", ...Object.fromEntries(
              Object.entries(req.headers).filter(([k]) => k.startsWith("x-"))
            )},
            body: JSON.stringify(body),
          });
          const response = await POST(request);
          res.statusCode = response.status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(await response.json()));
        } catch (err) {
          console.error("[api/generate] Dev handler error:", err.message);
          res.statusCode = 502;
          res.end(JSON.stringify({ error: "Generation unavailable" }));
        }
      });

      // SSE streaming middleware for chat endpoint
      server.middlewares.use("/api/chat", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        let body;
        try {
          body = JSON.parse(Buffer.concat(chunks).toString());
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: "Invalid JSON" }));
          return;
        }

        const ac = new AbortController();
        res.on("close", () => ac.abort());

        try {
          const { POST } = await import("./api/chat.js");
          const request = new Request("http://localhost/api/chat", {
            method: "POST",
            headers: { "content-type": "application/json", ...Object.fromEntries(
              Object.entries(req.headers).filter(([k]) => k.startsWith("x-"))
            )},
            body: JSON.stringify(body),
            signal: ac.signal,
          });

          const response = await POST(request);
          res.writeHead(response.status, Object.fromEntries(response.headers));
          const reader = response.body.getReader();
          const decoder = new TextDecoder();

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (ac.signal.aborted) { reader.cancel(); break; }
            res.write(decoder.decode(value, { stream: true }));
          }
        } catch (err) {
          if (!ac.signal.aborted) {
            res.write(`data: ${JSON.stringify({ type: "error", message: "Chat unavailable" })}\n\n`);
          }
        } finally {
          res.end();
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [apiDevPlugin(), react(), tailwindcss()],
  build: {
    rollupOptions: {
      external: ["@anthropic-ai/sdk"],
    },
  },
  test: {
    globals: true,
    setupFiles: ["./src/test-setup.js"],
  },
});
