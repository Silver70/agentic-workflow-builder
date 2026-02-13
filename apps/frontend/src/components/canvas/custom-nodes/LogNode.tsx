import type { NodeProps } from "@xyflow/react";
import { BaseNode } from "./BaseNode";

export function LogNode(props: NodeProps) {
  return <BaseNode icon="#" color="text-green-500" nodeProps={props} />;
}
