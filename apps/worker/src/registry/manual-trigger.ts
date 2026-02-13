import { ManualTriggerConfigSchema } from "@repo/shared/nodes";
import type { ExecutionContext, NodeOutput } from "@repo/shared/types";
import type { NodeHandler } from "./types.js";

export const manualTriggerHandler: NodeHandler = {
  async execute(
    config: Record<string, unknown>,
    _context: ExecutionContext,
  ): Promise<NodeOutput> {
    const parsed = ManualTriggerConfigSchema.parse(config);
    const data = parsed.data ?? {};

    console.log("[ManualTrigger] Workflow started with data:", data);

    return data;
  },
};
