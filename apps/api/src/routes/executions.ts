import { Hono } from "hono";
import { db, executions, nodeRuns, eq } from "@repo/db";

export const executionRoutes = new Hono();

// ── GET /:id — Get execution status + node runs ─

executionRoutes.get("/:id", async (c) => {
  const id = c.req.param("id");

  const [execution] = await db
    .select()
    .from(executions)
    .where(eq(executions.id, id))
    .limit(1);

  if (!execution) {
    return c.json({ error: "Execution not found" }, 404);
  }

  const runs = await db
    .select()
    .from(nodeRuns)
    .where(eq(nodeRuns.executionId, id));

  return c.json({
    ...execution,
    nodeRuns: runs,
  });
});
