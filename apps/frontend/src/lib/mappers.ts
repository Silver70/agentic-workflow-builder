import type { Node, Edge } from "@xyflow/react";
import type { WorkflowDetail } from "./queries";

export interface FlowNodeData {
  refId: string;
  label: string;
  config: Record<string, any>;
  [key: string]: any;
}

export function dbToReactFlow(workflow: WorkflowDetail): {
  nodes: Node[];
  edges: Edge[];
} {
  const uuidToRefId = new Map(workflow.nodes.map((n) => [n.id, n.refId]));

  const nodes: Node[] = workflow.nodes.map((n) => ({
    id: n.refId,
    type: n.type,
    position: { x: n.positionX, y: n.positionY },
    data: {
      refId: n.refId,
      label: n.refId,
      config: n.config ?? {},
    } satisfies FlowNodeData,
  }));

  const edges: Edge[] = workflow.edges.map((e) => ({
    id: e.id,
    source: uuidToRefId.get(e.sourceNode) ?? e.sourceNode,
    target: uuidToRefId.get(e.targetNode) ?? e.targetNode,
    animated: true,
  }));

  return { nodes, edges };
}

export function reactFlowToApi(rfNodes: Node[], rfEdges: Edge[], name: string) {
  return {
    name,
    nodes: rfNodes.map((n) => ({
      id: n.id,
      type: n.type ?? "manual_trigger",
      config: (n.data as FlowNodeData)?.config ?? {},
      position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
    })),
    edges: rfEdges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
    })),
  };
}
