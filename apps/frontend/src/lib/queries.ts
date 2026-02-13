import { queryOptions } from "@tanstack/react-query";
import { api } from "./api";

export interface Workflow {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowNode {
  id: string;
  workflowId: string;
  refId: string;
  type: string;
  config: Record<string, any>;
  positionX: number;
  positionY: number;
}

export interface WorkflowEdge {
  id: string;
  sourceNode: string;
  targetNode: string;
  condition: string | null;
}

export interface WorkflowDetail extends Workflow {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface NodeRun {
  id: string;
  executionId: string;
  nodeId: string;
  status: string;
  input: Record<string, any> | null;
  output: Record<string, any> | null;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
}

export interface Execution {
  id: string;
  workflowId: string;
  status: string;
  context: Record<string, any> | null;
  error: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  nodeRuns: NodeRun[];
}

export const workflowsQuery = () =>
  queryOptions({
    queryKey: ["workflows"],
    queryFn: async () => {
      const { data } = await api.get<Workflow[]>("/api/workflows");
      return data;
    },
  });

export const workflowQuery = (id: string) =>
  queryOptions({
    queryKey: ["workflows", id],
    queryFn: async () => {
      const { data } = await api.get<WorkflowDetail>(`/api/workflows/${id}`);
      return data;
    },
  });

export const executionQuery = (id: string) =>
  queryOptions({
    queryKey: ["executions", id],
    queryFn: async () => {
      const { data } = await api.get<Execution>(`/api/executions/${id}`);
      return data;
    },
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === "success" || status === "error") return false;
      return 2000;
    },
  });
