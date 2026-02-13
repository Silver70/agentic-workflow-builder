import type { NodeRun } from "~/lib/queries";

const statusColors: Record<string, string> = {
  running: "bg-blue-500",
  success: "bg-green-500",
  error: "bg-red-500",
  pending: "bg-gray-400",
};

export function ExecutionTimeline({ nodeRuns }: { nodeRuns: NodeRun[] }) {
  if (nodeRuns.length === 0) {
    return (
      <p className="text-sm text-gray-400 py-4">No node runs recorded yet.</p>
    );
  }

  return (
    <div className="space-y-0">
      {nodeRuns.map((run, i) => (
        <div key={run.id} className="flex gap-4">
          {/* Timeline line + dot */}
          <div className="flex flex-col items-center">
            <div
              className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${statusColors[run.status] ?? "bg-gray-400"}`}
            />
            {i < nodeRuns.length - 1 && (
              <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-700 my-1" />
            )}
          </div>

          {/* Content */}
          <div className="pb-6 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {run.nodeId}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full text-white ${statusColors[run.status] ?? "bg-gray-400"}`}
              >
                {run.status}
              </span>
            </div>

            {run.finishedAt && (
              <p className="text-[10px] text-gray-400 mt-0.5">
                {new Date(run.finishedAt).toLocaleTimeString()}
              </p>
            )}

            {run.output && (
              <pre className="mt-2 text-xs bg-gray-100 dark:bg-gray-800 rounded p-2 overflow-x-auto max-h-40">
                {JSON.stringify(run.output, null, 2)}
              </pre>
            )}

            {run.error && (
              <pre className="mt-2 text-xs bg-red-50 dark:bg-red-900/20 text-red-600 rounded p-2 overflow-x-auto">
                {run.error}
              </pre>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
