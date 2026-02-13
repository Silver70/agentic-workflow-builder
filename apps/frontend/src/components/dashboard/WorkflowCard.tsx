import { Link } from "@tanstack/react-router";
import type { Workflow } from "~/lib/queries";

interface WorkflowCardProps {
  workflow: Workflow;
  onDelete: (id: string) => void;
  onExecute: (id: string) => void;
}

export function WorkflowCard({
  workflow,
  onDelete,
  onExecute,
}: WorkflowCardProps) {
  return (
    <div className="border rounded-lg p-4 bg-white dark:bg-gray-900 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <Link
            to="/workflows/$workflowId"
            params={{ workflowId: workflow.id }}
            className="text-base font-medium text-gray-900 dark:text-gray-100 hover:text-indigo-600 truncate block"
          >
            {workflow.name}
          </Link>
          <p className="text-xs text-gray-500 mt-1">
            Updated {new Date(workflow.updatedAt).toLocaleDateString()}
          </p>
        </div>
        <span
          className={`text-xs px-2 py-0.5 rounded-full ${
            workflow.isActive
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
          }`}
        >
          {workflow.isActive ? "Active" : "Inactive"}
        </span>
      </div>
      <div className="flex gap-2 mt-4">
        <Link
          to="/workflows/$workflowId"
          params={{ workflowId: workflow.id }}
          className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
        >
          Edit
        </Link>
        <button
          onClick={() => onExecute(workflow.id)}
          className="text-xs px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
        >
          Execute
        </button>
        <button
          onClick={() => onDelete(workflow.id)}
          className="text-xs px-3 py-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 transition-colors ml-auto"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
