import { Hono } from "hono";
import { db, workflows, nodes, edges, executions, eq } from "@repo/db";
import { z } from "zod/v4";
import { enqueueExecution } from "../lib/queue.js";

export const workflowRoutes = new Hono();

// ── Request Schemas ──────────────────────────

const NodeInputSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  config: z.record(z.string(), z.unknown()).default({}),
  position: z
    .object({
      x: z.number().default(0),
      y: z.number().default(0),
    })
    .optional(),
});

const EdgeInputSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  condition: z.string().optional(),
});

const CreateWorkflowSchema = z.object({
  name: z.string().min(1),
  nodes: z.array(NodeInputSchema).default([]),
  edges: z.array(EdgeInputSchema).default([]),
});

const UpdateWorkflowSchema = CreateWorkflowSchema.partial();

// ── GET / — List all workflows ───────────────

workflowRoutes.get("/", async (c) => {
  const allWorkflows = await db.select().from(workflows);
  return c.json(allWorkflows);
});

// ── GET /:id — Get workflow with nodes + edges ─

workflowRoutes.get("/:id", async (c) => {
  const id = c.req.param("id");

  const [workflow] = await db
    .select()
    .from(workflows)
    .where(eq(workflows.id, id))
    .limit(1);

  if (!workflow) {
    return c.json({ error: "Workflow not found" }, 404);
  }

  const workflowNodes = await db
    .select()
    .from(nodes)
    .where(eq(nodes.workflowId, id));
  const workflowEdges = await db
    .select()
    .from(edges)
    .where(eq(edges.workflowId, id));

  return c.json({
    ...workflow,
    nodes: workflowNodes,
    edges: workflowEdges,
  });
});

// ── POST / — Create a new workflow ───────────

workflowRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = CreateWorkflowSchema.parse(body);

  // Use a transaction so nodes + edges are atomic
  const result = await db.transaction(async (tx) => {
    const [workflow] = await tx
      .insert(workflows)
      .values({ name: parsed.name })
      .returning();

    // Insert nodes with refId = client-provided id
    const insertedNodes: Array<{ id: string; refId: string }> = [];
    if (parsed.nodes.length > 0) {
      const nodeRows = await tx
        .insert(nodes)
        .values(
          parsed.nodes.map((n) => ({
            workflowId: workflow!.id,
            refId: n.id,
            type: n.type,
            config: n.config,
            positionX: n.position?.x ?? 0,
            positionY: n.position?.y ?? 0,
          })),
        )
        .returning({ id: nodes.id, refId: nodes.refId });
      insertedNodes.push(...nodeRows);
    }

    // Map refId → UUID for edges
    const refToUuid = new Map(insertedNodes.map((n) => [n.refId, n.id]));

    if (parsed.edges.length > 0) {
      await tx.insert(edges).values(
        parsed.edges.map((e) => {
          const sourceUuid = refToUuid.get(e.source);
          const targetUuid = refToUuid.get(e.target);
          if (!sourceUuid || !targetUuid) {
            throw new Error(
              `Edge references unknown node: source="${e.source}", target="${e.target}"`,
            );
          }
          return {
            workflowId: workflow!.id,
            sourceNode: sourceUuid,
            targetNode: targetUuid,
            condition: e.condition ?? null,
          };
        }),
      );
    }

    return workflow!;
  });

  return c.json(result, 201);
});

// ── PUT /:id — Update workflow ───────────────

workflowRoutes.put("/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const parsed = UpdateWorkflowSchema.parse(body);

  const [existing] = await db
    .select()
    .from(workflows)
    .where(eq(workflows.id, id))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Workflow not found" }, 404);
  }

  await db.transaction(async (tx) => {
    if (parsed.name !== undefined) {
      await tx
        .update(workflows)
        .set({ name: parsed.name, updatedAt: new Date() })
        .where(eq(workflows.id, id));
    }

    // Replace nodes if provided
    if (parsed.nodes !== undefined) {
      // Deleting nodes cascades to edges via FK
      await tx.delete(nodes).where(eq(nodes.workflowId, id));

      const insertedNodes: Array<{ id: string; refId: string }> = [];
      if (parsed.nodes.length > 0) {
        const nodeRows = await tx
          .insert(nodes)
          .values(
            parsed.nodes.map((n) => ({
              workflowId: id,
              refId: n.id,
              type: n.type,
              config: n.config,
              positionX: n.position?.x ?? 0,
              positionY: n.position?.y ?? 0,
            })),
          )
          .returning({ id: nodes.id, refId: nodes.refId });
        insertedNodes.push(...nodeRows);
      }

      // Re-insert edges if both nodes and edges are provided
      if (parsed.edges !== undefined && parsed.edges.length > 0) {
        const refToUuid = new Map(insertedNodes.map((n) => [n.refId, n.id]));
        await tx.insert(edges).values(
          parsed.edges.map((e) => {
            const sourceUuid = refToUuid.get(e.source);
            const targetUuid = refToUuid.get(e.target);
            if (!sourceUuid || !targetUuid) {
              throw new Error(
                `Edge references unknown node: source="${e.source}", target="${e.target}"`,
              );
            }
            return {
              workflowId: id,
              sourceNode: sourceUuid,
              targetNode: targetUuid,
              condition: e.condition ?? null,
            };
          }),
        );
      }
    } else if (parsed.edges !== undefined) {
      // Only edges updated, need existing node mapping
      await tx.delete(edges).where(eq(edges.workflowId, id));
      if (parsed.edges.length > 0) {
        const existingNodes = await tx
          .select({ id: nodes.id, refId: nodes.refId })
          .from(nodes)
          .where(eq(nodes.workflowId, id));
        const refToUuid = new Map(existingNodes.map((n) => [n.refId, n.id]));

        await tx.insert(edges).values(
          parsed.edges.map((e) => {
            const sourceUuid = refToUuid.get(e.source);
            const targetUuid = refToUuid.get(e.target);
            if (!sourceUuid || !targetUuid) {
              throw new Error(
                `Edge references unknown node: source="${e.source}", target="${e.target}"`,
              );
            }
            return {
              workflowId: id,
              sourceNode: sourceUuid,
              targetNode: targetUuid,
              condition: e.condition ?? null,
            };
          }),
        );
      }
    }
  });

  return c.json({ success: true });
});

// ── DELETE /:id — Delete workflow ────────────

workflowRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");
  const deleted = await db
    .delete(workflows)
    .where(eq(workflows.id, id))
    .returning();

  if (deleted.length === 0) {
    return c.json({ error: "Workflow not found" }, 404);
  }

  return c.json({ success: true });
});

// ── POST /:id/execute — Trigger execution ────

workflowRoutes.post("/:id/execute", async (c) => {
  const workflowId = c.req.param("id");

  const [workflow] = await db
    .select()
    .from(workflows)
    .where(eq(workflows.id, workflowId))
    .limit(1);

  if (!workflow) {
    return c.json({ error: "Workflow not found" }, 404);
  }

  const [execution] = await db
    .insert(executions)
    .values({ workflowId, status: "pending" })
    .returning();

  await enqueueExecution(execution!.id, workflowId);

  return c.json(
    {
      executionId: execution!.id,
      status: "pending",
      message: "Execution queued",
    },
    202,
  );
});
