import type { NodeProps } from "@xyflow/react";
import { BaseNode } from "./BaseNode";

export function TriggerNode(props: NodeProps) {
  return <BaseNode icon=">" color="text-blue-500" nodeProps={props} />;
}
