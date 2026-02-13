import { Queue } from "bullmq";
import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

const connection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

export const executionQueue = new Queue("workflow-execution", {
  connection,
});

export async function enqueueExecution(
  executionId: string,
  workflowId: string,
): Promise<void> {
  await executionQueue.add(
    "execute",
    { executionId, workflowId },
    {
      removeOnComplete: 100,
      removeOnFail: 200,
    },
  );

  console.log(
    `[Queue] Enqueued execution ${executionId} for workflow ${workflowId}`,
  );
}
