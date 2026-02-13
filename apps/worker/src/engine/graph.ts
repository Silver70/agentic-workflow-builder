import type { WorkflowDefinition, NodeDefinition } from "@repo/shared/types";

export function findStartNode(workflow: WorkflowDefinition): NodeDefinition {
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

export function findNextNode(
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
