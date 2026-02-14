import { serve } from "@hono/node-server";
import { createNodeWebSocket } from "@hono/node-ws";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { workflowRoutes } from "./routes/workflows.js";
import { executionRoutes } from "./routes/executions.js";
import { nodeRoutes } from "./routes/nodes.js";
import { handleWsConnection } from "./lib/ws.js";

const app = new Hono();

const { upgradeWebSocket, injectWebSocket: injectWs } = createNodeWebSocket({
  app,
});

app.use("*", logger());
app.use("*", cors());

app.get("/health", (c) => c.json({ status: "ok" }));

app.route("/api/workflows", workflowRoutes);
app.route("/api/executions", executionRoutes);
app.route("/api/nodes/execute-test", nodeRoutes);

// WebSocket endpoint for real-time execution updates
app.get(
  "/ws/executions/:id",
  upgradeWebSocket((c) => {
    const executionId = c.req.param("id");
    let cleanup: (() => void) | null = null;

    return {
      onOpen(_evt, ws) {
        cleanup = handleWsConnection(executionId, {
          send: (data: string) => ws.send(data),
        });
      },
      onClose() {
        cleanup?.();
      },
    };
  }),
);

const port = Number(process.env.PORT) || 4000;

console.log(`API server starting on port ${port}`);

const server = serve({ fetch: app.fetch, port });

injectWs(server);
