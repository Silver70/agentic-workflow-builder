import { useCallback, useMemo, useRef, type DragEvent } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type ReactFlowInstance,
} from "@xyflow/react";
import { useWorkflowStore } from "~/stores/workflow-store";
import { nodeTypes } from "./custom-nodes";

let nodeIdCounter = 0;

function generateNodeId(type: string) {
  nodeIdCounter++;
  return `${type}_${nodeIdCounter}`;
}

interface WorkflowCanvasProps {
  nodeStatuses: Map<string, string>;
}

export function WorkflowCanvas({ nodeStatuses }: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useRef<ReactFlowInstance | null>(null);

  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const onNodesChange = useWorkflowStore((s) => s.onNodesChange);
  const onEdgesChange = useWorkflowStore((s) => s.onEdgesChange);
  const onConnect = useWorkflowStore((s) => s.onConnect);
  const addNode = useWorkflowStore((s) => s.addNode);
  const setSelectedNodeId = useWorkflowStore((s) => s.setSelectedNodeId);

  // Merge glow status into node data for rendering
  const displayNodes: Node[] = useMemo(() => {
    if (nodeStatuses.size === 0) return nodes;
    return nodes.map((n) => {
      const status = nodeStatuses.get(n.id);
      if (!status) return n;
      return { ...n, data: { ...n.data, glowStatus: status } };
    });
  }, [nodes, nodeStatuses]);

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData("application/reactflow");
      if (!type || !reactFlowInstance.current) return;

      const position = reactFlowInstance.current.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const id = generateNodeId(type);
      const defaultConfig: Record<string, any> =
        type === "http_request" ? { method: "GET", url: "" } : {};
      const newNode = {
        id,
        type,
        position,
        data: {
          refId: id,
          label: id,
          config: defaultConfig,
        },
      };

      addNode(newNode);
      setSelectedNodeId(id);
    },
    [addNode, setSelectedNodeId],
  );

  return (
    <div ref={reactFlowWrapper} className="flex-1 bg-gray-950">
      <ReactFlow
        nodes={displayNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={(instance) => {
          reactFlowInstance.current = instance;
        }}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        onPaneClick={() => setSelectedNodeId(null)}
        nodeTypes={nodeTypes}
        fitView
        className="bg-gray-950"
      >
        <Background gap={20} size={1} color="rgb(55, 65, 81)" />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
