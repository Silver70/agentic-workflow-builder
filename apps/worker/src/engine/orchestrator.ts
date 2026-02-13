import type {
  WorkflowDefinition,
  ExecutionContext,
  ExecutionResult,
  NodeDefinition,
} from "@repo/shared/types";
import { getNodeHandler } from "../registry/index.js";

const MAX_STEPS = 50;

/**
 * Finds the start node — the node with no incoming edges.
 */
function findStartNode(workflow: WorkflowDefinition): NodeDefinition {
  const targetIds = new Set(workflow.edges.map((e) => e.target));

  const startNodes = workflow.nodes.filter((n) => !targetIds.has(n.id));

  if (startNodes.length === 0) {
    throw new Error("No start node found (every node has an incoming edge)");
  }
  if (startNodes.length > 1) {
    throw new Error(
      `Multiple start nodes found: ${startNodes.map((n) => n.id).join(", ")}`,
    );
  }

  return startNodes[0]!;
}

/**
 * Finds the next node to execute by following outgoing edges.
 */
function findNextNode(
  currentNodeId: string,
  workflow: WorkflowDefinition,
): NodeDefinition | null {
  const edge = workflow.edges.find((e) => e.source === currentNodeId);
  if (!edge) return null;

  const nextNode = workflow.nodes.find((n) => n.id === edge.target);
  if (!nextNode) {
    throw new Error(`Edge points to non-existent node: "${edge.target}"`);
  }

  return nextNode;
}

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
