import { Link } from "@tanstack/react-router";
import { ArrowLeft, Save, Play } from "lucide-react";
import { useWorkflowStore } from "~/stores/workflow-store";

interface ToolbarProps {
  onSave: () => void;
  onExecute: () => void;
  isSaving: boolean;
  isExecuting: boolean;
}

export function Toolbar({
  onSave,
  onExecute,
  isSaving,
  isExecuting,
}: ToolbarProps) {
  const workflowName = useWorkflowStore((s) => s.workflowName);
  const setWorkflowName = useWorkflowStore((s) => s.setWorkflowName);
  const isDirty = useWorkflowStore((s) => s.isDirty);

  return (
    <div className="h-12 border-b border-gray-800 flex items-center px-4 bg-gray-900 shrink-0">
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="text-sm text-gray-500 hover:text-gray-300 flex items-center gap-1 transition-colors"
        >
          <ArrowLeft size={14} />
          Back
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center gap-2">
        <input
          type="text"
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
          className="text-sm font-medium bg-transparent border-none outline-none focus:ring-0 w-48 text-gray-200 placeholder-gray-600 text-center"
          placeholder="Workflow name"
        />
        {isDirty && (
          <span className="text-[10px] text-amber-500 font-medium">
            unsaved
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onSave}
          disabled={isSaving}
          className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-lg shadow-blue-900/30"
        >
          <Save size={12} />
          {isSaving ? "Saving..." : "Save"}
        </button>
        <button
          onClick={onExecute}
          disabled={isExecuting}
          className="px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-lg shadow-green-900/30"
        >
          <Play size={12} />
          {isExecuting ? "Executing..." : "Execute"}
        </button>
      </div>
    </div>
  );
}
