import type { NodeHandler } from "./types.js";
import { manualTriggerHandler } from "./manual-trigger.js";
import { httpRequestHandler } from "./http-request.js";
import { logHandler } from "./log.js";

const registry = new Map<string, NodeHandler>([
  ["manual_trigger", manualTriggerHandler],
  ["http_request", httpRequestHandler],
  ["log", logHandler],
]);

export function getNodeHandler(type: string): NodeHandler {
  const handler = registry.get(type);
  if (!handler) {
    throw new Error(`Unknown node type: "${type}"`);
  }
  return handler;
}

export { registry };
