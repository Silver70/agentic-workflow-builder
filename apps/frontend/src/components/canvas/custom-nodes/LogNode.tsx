import type { NodeProps } from "@xyflow/react";
import { FileText } from "lucide-react";
import { BaseNode } from "./BaseNode";

export function LogNode(props: NodeProps) {
  return (
    <BaseNode
      icon={<FileText size={18} className="text-green-400" />}
      iconBg="bg-green-500/20"
      nodeProps={props}
    />
  );
}
