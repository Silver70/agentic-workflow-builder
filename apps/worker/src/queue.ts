import { Worker } from "bullmq";
import Redis from "ioredis";
import { db, workflows, nodes, edges, executions, eq } from "@repo/db";
import { executeWorkflowWithAudit } from "./engine/db-orchestrator.js";
import type { WorkflowDefinition } from "@repo/shared/types";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

const connection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

interface ExecutionJobData {
  executionId: string;
  workflowId: string;
}

async function loadWorkflowFromDB(
  workflowId: string,
): Promise<WorkflowDefinition> {
  const [workflow] = await db
    .select()
    .from(workflows)
    .where(eq(workflows.id, workflowId))
    .limit(1);

  if (!workflow) {
    throw new Error(`Workflow ${workflowId} not found`);
  }

  const dbNodes = await db
    .select()
    .from(nodes)
    .where(eq(nodes.workflowId, workflowId));
  const dbEdges = await db
    .select()
    .from(edges)
    .where(eq(edges.workflowId, workflowId));

  // Map UUID-based node references back to refIds for the orchestrator
  const uuidToRefId = new Map(dbNodes.map((n) => [n.id, n.refId]));

  return {
    id: workflow.id,
    name: workflow.name,
    nodes: dbNodes.map((n) => ({
      id: n.refId,
      type: n.type,
      config: n.config as Record<string, unknown>,
      position: { x: n.positionX, y: n.positionY },
    })),
    edges: dbEdges.map((e) => ({
      id: e.id,
      source: uuidToRefId.get(e.sourceNode)!,
      target: uuidToRefId.get(e.targetNode)!,
      condition: e.condition ?? undefined,
    })),
  };
}

const worker = new Worker<ExecutionJobData>(
  "workflow-execution",
  async (job) => {
    const { executionId, workflowId } = job.data;

    console.log(
      `[Worker] Processing execution ${executionId} for workflow ${workflowId}`,
    );

    try {
      // Update execution status to "running"
      await db
        .update(executions)
        .set({ status: "running", startedAt: new Date() })
        .where(eq(executions.id, executionId));

      // Load workflow definition from DB
      const workflowDef = await loadWorkflowFromDB(workflowId);

      // Execute with auditing
      const result = await executeWorkflowWithAudit(workflowDef, executionId);

      // Update execution status to final state
      await db
        .update(executions)
        .set({
          status: result.status,
          context: result.context,
          error: result.error ?? null,
          finishedAt: new Date(),
        })
        .where(eq(executions.id, executionId));

      console.log(
        `[Worker] Execution ${executionId} finished: ${result.status}`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);

      await db
        .update(executions)
        .set({
          status: "error",
          error: message,
          finishedAt: new Date(),
        })
        .where(eq(executions.id, executionId));

      console.error(`[Worker] Execution ${executionId} crashed: ${message}`);
      throw err;
    }
  },
  {
    connection,
    concurrency: 5,
  },
);

worker.on("ready", () => {
  console.log("[Worker] Ready and listening for jobs...");
});

worker.on("failed", (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed:`, err.message);
});
