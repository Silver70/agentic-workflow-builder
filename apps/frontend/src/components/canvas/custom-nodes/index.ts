import type { NodeTypes } from "@xyflow/react";
import { TriggerNode } from "./TriggerNode";
import { HttpRequestNode } from "./HttpRequestNode";
import { LogNode } from "./LogNode";

export const nodeTypes: NodeTypes = {
  "manual_trigger": TriggerNode,
  "http_request": HttpRequestNode,
  log: LogNode,
};
