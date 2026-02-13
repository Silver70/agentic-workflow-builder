import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useWorkflowStore } from "~/stores/workflow-store";

interface BaseNodeProps {
  icon: string;
  color: string;
  nodeProps: NodeProps;
}

export function BaseNode({ icon, color, nodeProps }: BaseNodeProps) {
  const { id, data, selected } = nodeProps;
  const nodeData = data as Record<string, any>;
  const setSelectedNodeId = useWorkflowStore((s) => s.setSelectedNodeId);

  return (
    <div
      onClick={() => setSelectedNodeId(id)}
      className={`px-4 py-3 rounded-lg border-2 shadow-sm bg-white dark:bg-gray-900 min-w-[140px] cursor-pointer transition-all ${
        selected
          ? "border-indigo-500 shadow-indigo-200 dark:shadow-indigo-900/50"
          : "border-gray-200 dark:border-gray-700"
      }`}
      data-glow-status={nodeData.glowStatus ?? ""}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white"
      />
      <div className="flex items-center gap-2">
        <span className={`text-lg ${color}`}>{icon}</span>
        <div className="min-w-0">
          <div className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">
            {nodeData.label || id}
          </div>
          <div className="text-[10px] text-gray-400 capitalize">
            {nodeProps.type}
          </div>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white"
      />
    </div>
  );
}
