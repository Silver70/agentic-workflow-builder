import type { NodeProps } from "@xyflow/react";
import { BaseNode } from "./BaseNode";

export function HttpRequestNode(props: NodeProps) {
  return <BaseNode icon="~" color="text-orange-500" nodeProps={props} />;
}
