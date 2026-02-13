import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

interface WsClient {
  ws: { send: (data: string) => void };
  subscriber: any;
  channel: string;
}

const clients = new Map<string, Set<WsClient>>();

export function handleWsConnection(
  executionId: string,
  ws: { send: (data: string) => void },
): () => void {
  const channel = `execution:${executionId}`;
  const subscriber = new Redis(REDIS_URL, {
    maxRetriesPerRequest: null,
  });

  const client: WsClient = { ws, subscriber, channel };

  if (!clients.has(executionId)) {
    clients.set(executionId, new Set());
  }
  clients.get(executionId)!.add(client);

  subscriber.subscribe(channel, (err: Error | null) => {
    if (err) {
      console.error(`[WS] Failed to subscribe to ${channel}:`, err.message);
    }
  });

  subscriber.on("message", (_ch: string, message: string) => {
    try {
      ws.send(message);
    } catch {
      // client may have disconnected
    }
  });

  // Return cleanup function
  return () => {
    subscriber.unsubscribe(channel);
    subscriber.disconnect();
    const set = clients.get(executionId);
    if (set) {
      set.delete(client);
      if (set.size === 0) clients.delete(executionId);
    }
  };
}
