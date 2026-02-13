export interface NodeDefinition {
  id: string;
  type: string;
  config: Record<string, unknown>;
  position?: { x: number; y: number };
}

export interface EdgeDefinition {
  id: string;
  source: string;
  target: string;
  condition?: string;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  nodes: NodeDefinition[];
  edges: EdgeDefinition[];
}

export type ExecutionContext = Record<string, Record<string, unknown>>;

export interface NodeOutput {
  [key: string]: unknown;
}

export interface ExecutionResult {
  status: "success" | "error";
  context: ExecutionContext;
  error?: string;
}

export type ExecutionStatus = "pending" | "running" | "success" | "error";

export type NodeRunStatus = "running" | "success" | "error";
