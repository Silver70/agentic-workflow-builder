import { Link } from "@tanstack/react-router";
import { useWorkflowStore } from "~/stores/workflow-store";

interface ToolbarProps {
  onSave: () => void;
  onExecute: () => void;
  isSaving: boolean;
  isExecuting: boolean;
}

export function Toolbar({ onSave, onExecute, isSaving, isExecuting }: ToolbarProps) {
  const workflowName = useWorkflowStore((s) => s.workflowName);
  const setWorkflowName = useWorkflowStore((s) => s.setWorkflowName);
  const isDirty = useWorkflowStore((s) => s.isDirty);

  return (
    <div className="h-12 border-b flex items-center justify-between px-4 bg-white dark:bg-gray-900 shrink-0">
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          &larr; Back
        </Link>
        <div className="w-px h-5 bg-gray-200 dark:bg-gray-700" />
        <input
          type="text"
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
          className="text-sm font-medium bg-transparent border-none outline-none focus:ring-0 w-48"
          placeholder="Workflow name"
        />
        {isDirty && (
          <span className="text-[10px] text-amber-500 font-medium">unsaved</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onSave}
          disabled={isSaving}
          className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
        <button
          onClick={onExecute}
          disabled={isExecuting}
          className="px-3 py-1.5 text-xs bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          {isExecuting ? "Executing..." : "Execute"}
        </button>
      </div>
    </div>
  );
}
