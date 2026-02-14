import { Hono } from "hono";
import { z } from "zod/v4";
import { executeNode } from "../lib/node-executor.js";

export const nodeRoutes = new Hono();

const ExecuteTestSchema = z.object({
  type: z.string().min(1),
  config: z.record(z.string(), z.unknown()).default({}),
  context: z.record(z.string(), z.record(z.string(), z.unknown())).optional(),
});

nodeRoutes.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const parsed = ExecuteTestSchema.parse(body);
    const output = await executeNode(
      parsed.type,
      parsed.config,
      parsed.context ?? {},
    );
    return c.json({ success: true, output });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return c.json({ success: false, error: message }, 400);
  }
});
