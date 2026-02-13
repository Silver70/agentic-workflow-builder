import { useWorkflowStore } from "~/stores/workflow-store";

export function ConfigPanel() {
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const nodes = useWorkflowStore((s) => s.nodes);
  const updateNodeConfig = useWorkflowStore((s) => s.updateNodeConfig);
  const setSelectedNodeId = useWorkflowStore((s) => s.setSelectedNodeId);

  const node = nodes.find((n) => n.id === selectedNodeId);

  if (!node) {
    return (
      <div className="w-72 border-l bg-gray-50 dark:bg-gray-900 p-4 shrink-0 flex items-center justify-center text-sm text-gray-400">
        Select a node to configure
      </div>
    );
  }

  const config = (node.data as any)?.config ?? {};

  function setConfig(key: string, value: unknown) {
    updateNodeConfig(node!.id, { ...config, [key]: value });
  }

  return (
    <div className="w-72 border-l bg-gray-50 dark:bg-gray-900 p-4 shrink-0 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">Configure Node</h3>
        <button
          onClick={() => setSelectedNodeId(null)}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
        >
          x
        </button>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <label className="block text-xs text-gray-500 mb-1">ID</label>
          <input
            type="text"
            value={node.id}
            readOnly
            className="w-full px-2 py-1.5 border rounded bg-gray-100 dark:bg-gray-800 text-gray-500 text-xs"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">Type</label>
          <input
            type="text"
            value={node.type ?? ""}
            readOnly
            className="w-full px-2 py-1.5 border rounded bg-gray-100 dark:bg-gray-800 text-gray-500 text-xs"
          />
        </div>

        {node.type === "http_request" && (
          <>
            <div>
              <label className="block text-xs text-gray-500 mb-1">URL</label>
              <input
                type="text"
                value={(config.url as string) ?? ""}
                onChange={(e) => setConfig("url", e.target.value)}
                placeholder="https://api.example.com/data"
                className="w-full px-2 py-1.5 border rounded dark:bg-gray-800 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Method</label>
              <select
                value={(config.method as string) ?? "GET"}
                onChange={(e) => setConfig("method", e.target.value)}
                className="w-full px-2 py-1.5 border rounded dark:bg-gray-800 text-xs"
              >
                <option>GET</option>
                <option>POST</option>
                <option>PUT</option>
                <option>DELETE</option>
                <option>PATCH</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Body (JSON)</label>
              <textarea
                value={(config.body as string) ?? ""}
                onChange={(e) => setConfig("body", e.target.value)}
                placeholder='{"key": "value"}'
                rows={3}
                className="w-full px-2 py-1.5 border rounded dark:bg-gray-800 text-xs font-mono"
              />
            </div>
          </>
        )}

        {node.type === "log" && (
          <div>
            <label className="block text-xs text-gray-500 mb-1">Message</label>
            <textarea
              value={(config.message as string) ?? ""}
              onChange={(e) => setConfig("message", e.target.value)}
              placeholder="Log message with {{node_id.field}} interpolation"
              rows={3}
              className="w-full px-2 py-1.5 border rounded dark:bg-gray-800 text-xs font-mono"
            />
          </div>
        )}

        {node.type === "manual_trigger" && (
          <p className="text-xs text-gray-400">
            This node triggers the workflow manually. No configuration needed.
          </p>
        )}
      </div>
    </div>
  );
}
