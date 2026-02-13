import type { ExecutionContext, NodeOutput } from "@repo/shared/types";

export interface NodeHandler {
  execute(
    config: Record<string, unknown>,
    context: ExecutionContext
  ): Promise<NodeOutput>;
}
