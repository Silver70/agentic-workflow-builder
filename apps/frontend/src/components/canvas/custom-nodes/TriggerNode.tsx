import type { NodeProps } from "@xyflow/react";
import { Zap } from "lucide-react";
import { BaseNode } from "./BaseNode";

export function TriggerNode(props: NodeProps) {
  return (
    <BaseNode
      icon={<Zap size={18} className="text-blue-400" />}
      iconBg="bg-blue-500/20"
      nodeProps={props}
    />
  );
}
