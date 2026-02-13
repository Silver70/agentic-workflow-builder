import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { workflowRoutes } from "./routes/workflows.js";
import { executionRoutes } from "./routes/executions.js";

const app = new Hono();

app.use("*", logger());
app.use("*", cors());

app.get("/health", (c) => c.json({ status: "ok" }));

app.route("/api/workflows", workflowRoutes);
app.route("/api/executions", executionRoutes);

const port = Number(process.env.PORT) || 4000;

console.log(`API server starting on port ${port}`);

serve({ fetch: app.fetch, port });
