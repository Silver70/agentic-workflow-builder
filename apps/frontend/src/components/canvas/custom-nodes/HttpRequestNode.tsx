import type { NodeProps } from "@xyflow/react";
import { Globe } from "lucide-react";
import { BaseNode } from "./BaseNode";

export function HttpRequestNode(props: NodeProps) {
  return (
    <BaseNode
      icon={<Globe size={18} className="text-orange-400" />}
      iconBg="bg-orange-500/20"
      nodeProps={props}
    />
  );
}
