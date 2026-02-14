import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useWorkflowStore } from "~/stores/workflow-store";
import { X, Circle, Play, Loader2 } from "lucide-react";
import { api } from "~/lib/api";

export function ConfigPanel() {
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const nodes = useWorkflowStore((s) => s.nodes);
  const updateNodeConfig = useWorkflowStore((s) => s.updateNodeConfig);
  const setSelectedNodeId = useWorkflowStore((s) => s.setSelectedNodeId);

  const [testResult, setTestResult] = useState<{ success: boolean; output?: unknown; error?: string } | null>(null);

  const testMutation = useMutation({
    mutationFn: async (payload: { type: string; config: Record<string, unknown> }) => {
      const res = await api.post("/api/nodes/execute-test", payload);
      return res.data as { success: boolean; output?: unknown; error?: string };
    },
    onSuccess: (data) => setTestResult(data),
    onError: (err: any) => {
      const message = err?.response?.data?.error ?? err.message ?? "Unknown error";
      setTestResult({ success: false, error: message });
    },
  });

  // Clear test results when switching nodes
  useEffect(() => {
    setTestResult(null);
    testMutation.reset();
  }, [selectedNodeId]);

  const node = nodes.find((n) => n.id === selectedNodeId);

  if (!node) {
    return (
      <div className="w-80 border-l border-gray-800 bg-gray-950 shrink-0 flex flex-col items-center justify-center text-center p-6">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-gray-700 flex items-center justify-center mb-3">
          <Circle className="text-gray-600" size={24} />
        </div>
        <p className="text-sm font-medium text-gray-400">No Block Selected</p>
        <p className="text-xs text-gray-600 mt-1">Click a node on the canvas to configure it</p>
      </div>
    );
  }

  const config = (node.data as any)?.config ?? {};

  function setConfig(key: string, value: unknown) {
    updateNodeConfig(node!.id, { ...config, [key]: value });
  }

  return (
    <div className="w-80 border-l border-gray-800 bg-gray-950 shrink-0 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Selected Block</p>
          <h3 className="text-sm font-semibold text-gray-100 mt-0.5">{node.type}</h3>
        </div>
        <button
          onClick={() => setSelectedNodeId(null)}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">Node ID</label>
          <input
            type="text"
            value={node.id}
            readOnly
            className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-gray-400 text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">Type</label>
          <input
            type="text"
            value={node.type ?? ""}
            readOnly
            className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-gray-400 text-xs"
          />
        </div>

        {node.type === "http_request" && (
          <>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">URL</label>
              <input
                type="text"
                value={(config.url as string) ?? ""}
                onChange={(e) => setConfig("url", e.target.value)}
                placeholder="https://api.example.com/data"
                className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-gray-200 text-xs placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Method</label>
              <select
                value={(config.method as string) ?? "GET"}
                onChange={(e) => setConfig("method", e.target.value)}
                className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-gray-200 text-xs focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option>GET</option>
                <option>POST</option>
                <option>PUT</option>
                <option>DELETE</option>
                <option>PATCH</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Body (JSON)</label>
              <textarea
                value={(config.body as string) ?? ""}
                onChange={(e) => setConfig("body", e.target.value)}
                placeholder='{"key": "value"}'
                rows={4}
                className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-gray-200 text-xs font-mono placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors resize-none"
              />
            </div>
          </>
        )}

        {node.type === "log" && (
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Message</label>
            <textarea
              value={(config.message as string) ?? ""}
              onChange={(e) => setConfig("message", e.target.value)}
              placeholder="Log message with {{node_id.field}} interpolation"
              rows={4}
              className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-gray-200 text-xs font-mono placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors resize-none"
            />
          </div>
        )}

        {node.type === "manual_trigger" && (
          <p className="text-xs text-gray-500 bg-gray-900 rounded-lg p-3 border border-gray-800">
            This node triggers the workflow manually. No configuration needed.
          </p>
        )}

        {/* Test Run Output */}
        {testResult && (
          <div className="mt-2">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Test Output</label>
            {testResult.success ? (
              <pre className="w-full px-3 py-2 border border-gray-800 rounded-lg bg-gray-900 text-green-400 text-xs font-mono overflow-x-auto whitespace-pre-wrap max-h-48 overflow-y-auto">
                {JSON.stringify(testResult.output, null, 2)}
              </pre>
            ) : (
              <pre className="w-full px-3 py-2 border border-red-900/50 rounded-lg bg-gray-900 text-red-400 text-xs font-mono overflow-x-auto whitespace-pre-wrap max-h-48 overflow-y-auto">
                {testResult.error}
              </pre>
            )}
          </div>
        )}
      </div>

      {/* Test Run Footer */}
      {(node.type === "http_request" || node.type === "log") && (
        <div className="p-4 border-t border-gray-800">
          <button
            onClick={() => testMutation.mutate({ type: node.type!, config })}
            disabled={testMutation.isPending}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg transition-colors"
          >
            {testMutation.isPending ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play size={14} />
                Test Run
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
