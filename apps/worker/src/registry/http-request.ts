import axios from "axios";
import { HttpRequestConfigSchema } from "@repo/shared/nodes";
import type { ExecutionContext, NodeOutput } from "@repo/shared/types";
import { resolveVariables, resolveObjectVariables } from "@repo/shared/utils";
import type { NodeHandler } from "./types.js";

export const httpRequestHandler: NodeHandler = {
  async execute(
    config: Record<string, unknown>,
    context: ExecutionContext
  ): Promise<NodeOutput> {
    const parsed = HttpRequestConfigSchema.parse(config);

    const url = resolveVariables(parsed.url, context);
    const headers = parsed.headers
      ? resolveObjectVariables(parsed.headers, context)
      : undefined;

    let body = parsed.body;
    if (typeof body === "string") {
      body = resolveVariables(body, context);
    }

    console.log(`[HTTPRequest] ${parsed.method} ${url}`);

    const response = await axios({
      method: parsed.method,
      url,
      headers,
      data: body,
    });

    console.log(`[HTTPRequest] Response status: ${response.status}`);

    return response.data as NodeOutput;
  },
};
