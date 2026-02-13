import type {
  WorkflowDefinition,
  ExecutionContext,
  ExecutionResult,
  NodeDefinition,
} from "@repo/shared/types";
import { getNodeHandler } from "../registry/index.js";
import { findStartNode, findNextNode } from "./graph.js";

const MAX_STEPS = 50;

/**
 * Executes a workflow by traversing nodes linearly following edges.
 * Maintains a global execution context keyed by node ID.
 */
export async function executeWorkflow(
  workflow: WorkflowDefinition,
): Promise<ExecutionResult> {
  const context: ExecutionContext = {};
  let currentNode: NodeDefinition | null = findStartNode(workflow);
  let steps = 0;

  console.log(`\n=== Executing workflow: "${workflow.name}" ===\n`);

  while (currentNode !== null) {
    if (steps >= MAX_STEPS) {
      return {
        status: "error",
        context,
        error: `Execution exceeded MAX_STEPS (${MAX_STEPS})`,
      };
    }

    console.log(
      `--- Step ${steps + 1}: [${currentNode.type}] (${currentNode.id}) ---`,
    );

    const handler = getNodeHandler(currentNode.type);

    try {
      const output = await handler.execute(currentNode.config, context);
      context[currentNode.id] = output;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);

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
