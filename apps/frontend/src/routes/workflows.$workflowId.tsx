import { createFileRoute, Link } from "@tanstack/react-router";
import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { workflowQuery } from "~/lib/queries";
import { dbToReactFlow, reactFlowToApi } from "~/lib/mappers";
import { api } from "~/lib/api";
import { useWorkflowStore } from "~/stores/workflow-store";
import { useExecutionWs } from "~/hooks/use-execution-ws";
import { Toolbar } from "~/components/canvas/Toolbar";
import { NodePalette } from "~/components/canvas/NodePalette";
import { WorkflowCanvas } from "~/components/canvas/WorkflowCanvas";
import { ConfigPanel } from "~/components/canvas/ConfigPanel";

export const Route = createFileRoute("/workflows/$workflowId")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(workflowQuery(params.workflowId)),
  component: WorkflowEditor,
});

function WorkflowEditor() {
  const { workflowId } = Route.useParams();
  const { data: workflow } = useSuspenseQuery(workflowQuery(workflowId));
  const queryClient = useQueryClient();

  const setWorkflow = useWorkflowStore((s) => s.setWorkflow);
  const markClean = useWorkflowStore((s) => s.markClean);

  const [activeExecutionId, setActiveExecutionId] = useState<string | null>(
    null,
  );
  const nodeStatuses = useExecutionWs(activeExecutionId);

  // Hydrate store from API data on load
  useEffect(() => {
    const { nodes: rfNodes, edges: rfEdges } = dbToReactFlow(workflow);
    setWorkflow(workflow.id, workflow.name, rfNodes, rfEdges);
  }, [workflow.id]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      // Read directly from store to avoid stale closures
      const { nodes, edges, workflowName } = useWorkflowStore.getState();
      const payload = reactFlowToApi(nodes, edges, workflowName);
      await api.put(`/api/workflows/${workflowId}`, payload);
    },
    onSuccess: () => {
      markClean();
      queryClient.invalidateQueries({ queryKey: ["workflows", workflowId] });
    },
  });

  const executeMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/api/workflows/${workflowId}/execute`);
      return data;
    },
    onSuccess: (data) => {
      setActiveExecutionId(data.executionId);
    },
  });

  return (
    <ReactFlowProvider>
      <div className="flex-1 flex flex-col overflow-hidden">
        <Toolbar
          onSave={() => saveMutation.mutate()}
          onExecute={() => executeMutation.mutate()}
          isSaving={saveMutation.isPending}
          isExecuting={executeMutation.isPending}
        />
        {activeExecutionId && (
          <div className="px-4 py-1.5 bg-blue-50 dark:bg-blue-900/20 border-b text-xs flex items-center gap-2">
            <span className="text-blue-600 dark:text-blue-400">
              Execution running...
            </span>
            <Link
              to="/executions/$executionId"
              params={{ executionId: activeExecutionId }}
              className="text-indigo-600 hover:underline"
            >
              View details
            </Link>
          </div>
        )}
        <div className="flex-1 flex overflow-hidden">
          <NodePalette />
          <WorkflowCanvas nodeStatuses={nodeStatuses} />
          <ConfigPanel />
        </div>
      </div>
    </ReactFlowProvider>
  );
}
