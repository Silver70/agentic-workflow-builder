import { useEffect, useRef, useState } from "react";

export interface NodeStatus {
  nodeRefId: string;
  status: string;
}

export function useExecutionWs(executionId: string | null) {
  const [nodeStatuses, setNodeStatuses] = useState<Map<string, string>>(
    new Map(),
  );
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!executionId) return;

    const ws = new WebSocket(
      `ws://localhost:4000/ws/executions/${executionId}`,
    );
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data: NodeStatus = JSON.parse(event.data);
        setNodeStatuses((prev) => {
          const next = new Map(prev);
          next.set(data.nodeRefId, data.status);
          return next;
        });
      } catch {
        // ignore malformed messages
      }
    };

    ws.onerror = () => {
      // silently handle connection errors
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [executionId]);

  return nodeStatuses;
}
