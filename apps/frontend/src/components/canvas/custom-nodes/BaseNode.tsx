import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useWorkflowStore } from "~/stores/workflow-store";
import clsx from "clsx";

interface BaseNodeProps {
  icon: React.ReactNode;
  iconBg: string;
  nodeProps: NodeProps;
}

export function BaseNode({ icon, iconBg, nodeProps }: BaseNodeProps) {
  const { id, data, selected } = nodeProps;
  const nodeData = data as Record<string, any>;
  const setSelectedNodeId = useWorkflowStore((s) => s.setSelectedNodeId);

  return (
    <div
      onClick={() => setSelectedNodeId(id)}
      className={clsx(
        "px-4 py-3 rounded-lg border-2 shadow-sm bg-gray-900 min-w-[220px] cursor-pointer transition-all",
        selected
          ? "border-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)]"
          : "border-gray-700 hover:border-gray-600"
      )}
      data-glow-status={nodeData.glowStatus ?? ""}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-gray-500 !border-2 !border-gray-900"
      />
      <div className="flex items-center gap-3">
        <div className={clsx("w-9 h-9 rounded-lg flex items-center justify-center shrink-0", iconBg)}>
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-gray-100 truncate">
            {nodeData.label || id}
          </div>
          <div className="text-[10px] text-gray-500 capitalize">
            {nodeProps.type}
          </div>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-gray-500 !border-2 !border-gray-900"
      />
    </div>
  );
}
