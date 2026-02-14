import axios from "axios";
import {
  HttpRequestConfigSchema,
  LogConfigSchema,
  ManualTriggerConfigSchema,
} from "@repo/shared/nodes";
import { resolveVariables, resolveObjectVariables } from "@repo/shared/utils";
import type { ExecutionContext, NodeOutput } from "@repo/shared/types";

type Handler = (
  config: Record<string, unknown>,
  context: ExecutionContext,
) => Promise<NodeOutput>;

const handlers: Record<string, Handler> = {
  manual_trigger: async (config, _context) => {
    const parsed = ManualTriggerConfigSchema.parse(config);
    return parsed.data ?? {};
  },

  http_request: async (config, context) => {
    const parsed = HttpRequestConfigSchema.parse(config);
    const url = resolveVariables(parsed.url, context);
    const headers = parsed.headers
      ? resolveObjectVariables(parsed.headers, context)
      : undefined;
    let body = parsed.body;
    if (typeof body === "string") {
      body = resolveVariables(body, context);
    }
    const response = await axios({
      method: parsed.method,
      url,
      headers,
      data: body,
    });
    return response.data as NodeOutput;
  },

  log: async (config, context) => {
    const parsed = LogConfigSchema.parse(config);
    const message = resolveVariables(parsed.message, context);
    return { message };
  },
};

export async function executeNode(
  type: string,
  config: Record<string, unknown>,
  context: ExecutionContext,
): Promise<NodeOutput> {
  const handler = handlers[type];
  if (!handler) {
    throw new Error(`Unknown node type: "${type}"`);
  }
  return handler(config, context);
}
