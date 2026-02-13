import type { DragEvent } from "react";

const NODE_TYPES = [
  { type: "manual_trigger", label: "Manual Trigger", icon: ">", color: "text-blue-500" },
  { type: "http_request", label: "HTTP Request", icon: "~", color: "text-orange-500" },
  { type: "log", label: "Log", icon: "#", color: "text-green-500" },
] as const;

function onDragStart(event: DragEvent, nodeType: string) {
  event.dataTransfer.setData("application/reactflow", nodeType);
  event.dataTransfer.effectAllowed = "move";
}

export function NodePalette() {
  return (
    <div className="w-48 border-r bg-gray-50 dark:bg-gray-900 p-3 shrink-0 overflow-y-auto">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
        Nodes
      </h3>
      <div className="space-y-2">
        {NODE_TYPES.map(({ type, label, icon, color }) => (
          <div
            key={type}
            draggable
            onDragStart={(e) => onDragStart(e, type)}
            className="flex items-center gap-2 px-3 py-2 rounded border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 cursor-grab active:cursor-grabbing hover:shadow-sm transition-shadow text-sm"
          >
            <span className={color}>{icon}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
