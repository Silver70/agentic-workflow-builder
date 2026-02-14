import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { executionQuery } from "~/lib/queries";
import { ExecutionTimeline } from "~/components/execution/ExecutionTimeline";

export const Route = createFileRoute("/executions/$executionId")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(executionQuery(params.executionId)),
  component: ExecutionDetail,
});

const statusBadge: Record<string, string> = {
  pending: "bg-gray-800 text-gray-400 border-gray-700",
  running: "bg-blue-900/30 text-blue-400 border-blue-800",
  success: "bg-green-900/30 text-green-400 border-green-800",
  error: "bg-red-900/30 text-red-400 border-red-800",
};

function ExecutionDetail() {
  const { executionId } = Route.useParams();
  const { data: execution } = useSuspenseQuery(executionQuery(executionId));

  return (
    <div className="max-w-3xl mx-auto w-full px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/" className="text-sm text-gray-500 hover:text-gray-300 flex items-center gap-1 transition-colors">
          <ArrowLeft size={14} />
          Dashboard
        </Link>
        <div className="w-px h-5 bg-gray-700" />
        <h1 className="text-lg font-bold text-gray-100">Execution</h1>
        <span
          className={`text-xs px-2 py-0.5 rounded-full border ${statusBadge[execution.status] ?? "bg-gray-800 text-gray-400 border-gray-700"}`}
        >
          {execution.status}
        </span>
      </div>

      <div className="text-xs text-gray-500 mb-6 space-y-1">
        <p>
          <span className="font-medium text-gray-400">ID:</span> {execution.id}
        </p>
        <p>
          <span className="font-medium text-gray-400">Workflow:</span>{" "}
          <Link
            to="/workflows/$workflowId"
            params={{ workflowId: execution.workflowId }}
            className="text-blue-400 hover:underline"
          >
            {execution.workflowId}
          </Link>
        </p>
        {execution.startedAt && (
          <p>
            <span className="font-medium text-gray-400">Started:</span>{" "}
            {new Date(execution.startedAt).toLocaleString()}
          </p>
        )}
        {execution.finishedAt && (
          <p>
            <span className="font-medium text-gray-400">Finished:</span>{" "}
            {new Date(execution.finishedAt).toLocaleString()}
          </p>
        )}
      </div>

      {execution.error && (
        <div className="mb-6 p-3 bg-red-900/20 rounded-lg border border-red-800">
          <p className="text-sm text-red-400 font-medium">Error</p>
          <p className="text-xs text-red-500 mt-1">{execution.error}</p>
        </div>
      )}

      <h2 className="text-sm font-semibold text-gray-100 mb-4">Node Runs</h2>
      <ExecutionTimeline nodeRuns={execution.nodeRuns} />
    </div>
  );
}
