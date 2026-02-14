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
    <div className="border border-gray-800 rounded-lg p-4 bg-gray-900 hover:border-gray-600 transition-all">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <Link
            to="/workflows/$workflowId"
            params={{ workflowId: workflow.id }}
            className="text-base font-medium text-gray-100 hover:text-blue-400 truncate block"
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
              ? "bg-green-900/30 text-green-400 border border-green-800"
              : "bg-gray-800 text-gray-400 border border-gray-700"
          }`}
        >
          {workflow.isActive ? "Active" : "Inactive"}
        </span>
      </div>
      <div className="flex gap-2 mt-4">
        <Link
          to="/workflows/$workflowId"
          params={{ workflowId: workflow.id }}
          className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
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
          className="text-xs px-3 py-1.5 bg-red-900/30 text-red-400 rounded hover:bg-red-900/50 transition-colors ml-auto"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
