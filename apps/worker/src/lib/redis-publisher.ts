import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

const publisher = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

export async function publishNodeStatus(
  executionId: string,
  nodeRefId: string,
  status: string,
): Promise<void> {
  const channel = `execution:${executionId}`;
  const message = JSON.stringify({ nodeRefId, status });
  await publisher.publish(channel, message);
}
