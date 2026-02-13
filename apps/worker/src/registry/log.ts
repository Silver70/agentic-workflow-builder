import { LogConfigSchema } from "@repo/shared/nodes";
import type { ExecutionContext, NodeOutput } from "@repo/shared/types";
import { resolveVariables } from "@repo/shared/utils";
import type { NodeHandler } from "./types.js";

export const logHandler: NodeHandler = {
  async execute(
    config: Record<string, unknown>,
    context: ExecutionContext
  ): Promise<NodeOutput> {
    const parsed = LogConfigSchema.parse(config);

    const message = resolveVariables(parsed.message, context);

    console.log(`[Log] ${message}`);

    return { message };
  },
};
