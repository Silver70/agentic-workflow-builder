import type {
  WorkflowDefinition,
  ExecutionContext,
  ExecutionResult,
  NodeDefinition,
} from "@repo/shared/types";
import { getNodeHandler } from "../registry/index.js";
import { findStartNode, findNextNode } from "./graph.js";
import { db, nodeRuns, nodes, eq } from "@repo/db";
import { publishNodeStatus } from "../lib/redis-publisher.js";

const MAX_STEPS = 50;

/**
 * Executes a workflow with full DB auditing.
 * Each node start/finish is recorded in the node_runs table.
 */
export async function executeWorkflowWithAudit(
  workflow: WorkflowDefinition,
  executionId: string,
): Promise<ExecutionResult> {
  const context: ExecutionContext = {};
  let currentNode: NodeDefinition | null = findStartNode(workflow);
  let steps = 0;

  // Pre-build refId → DB UUID map to avoid N+1 queries
  const dbNodes = await db
    .select({ id: nodes.id, refId: nodes.refId })
    .from(nodes)
    .where(eq(nodes.workflowId, workflow.id));
  const refIdToDbId = new Map(dbNodes.map((n) => [n.refId, n.id]));

  console.log(`\n=== Executing workflow: "${workflow.name}" ===\n`);

  while (currentNode !== null) {
    if (steps >= MAX_STEPS) {
      return {
        status: "error",
        context,
        error: `Execution exceeded MAX_STEPS (${MAX_STEPS})`,
      };
    }

    const nodeDbId = refIdToDbId.get(currentNode.id);
    if (!nodeDbId) {
      return {
        status: "error",
        context,
        error: `No DB record for node "${currentNode.id}"`,
      };
    }

    console.log(
      `--- Step ${steps + 1}: [${currentNode.type}] (${currentNode.id}) ---`,
    );

    // Record node_run start
    const [nodeRun] = await db
      .insert(nodeRuns)
      .values({
        executionId,
        nodeId: nodeDbId,
        status: "running",
        input: currentNode.config as Record<string, unknown>,
      })
      .returning();

    const handler = getNodeHandler(currentNode.type);

    try {
      const output = await handler.execute(currentNode.config, context);
      context[currentNode.id] = output;

      // Record node_run success
      await db
        .update(nodeRuns)
        .set({
          status: "success",
          output: output as Record<string, unknown>,
          finishedAt: new Date(),
        })
        .where(eq(nodeRuns.id, nodeRun!.id));

      // Publish real-time status update
      await publishNodeStatus(executionId, currentNode.id, "success");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);

      // Record node_run failure
      await db
        .update(nodeRuns)
        .set({
          status: "error",
          error: message,
          finishedAt: new Date(),
        })
        .where(eq(nodeRuns.id, nodeRun!.id));

      // Publish real-time status update
      await publishNodeStatus(executionId, currentNode.id, "error");

      console.error(`[Error] Node "${currentNode.id}" failed: ${message}`);

      return {
        status: "error",
        context,
        error: `Node "${currentNode.id}" failed: ${message}`,
      };
    }

    steps++;
    currentNode = findNextNode(currentNode.id, workflow);
  }

  console.log(`\n=== Workflow completed in ${steps} step(s) ===\n`);

  return { status: "success", context };
}
