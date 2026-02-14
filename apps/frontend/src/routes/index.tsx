import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { workflowsQuery } from "~/lib/queries";
import { api } from "~/lib/api";
import { WorkflowCard } from "~/components/dashboard/WorkflowCard";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workflowsQuery()),
  component: Dashboard,
});

function Dashboard() {
  const { data: workflows } = useSuspenseQuery(workflowsQuery());
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const createMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/api/workflows", {
        name: "Untitled Workflow",
        nodes: [],
        edges: [],
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      navigate({ to: "/workflows/$workflowId", params: { workflowId: data.id } });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/workflows/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workflows"] }),
  });

  const executeMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/api/workflows/${id}/execute`);
      return data;
    },
    onSuccess: (data) => {
      navigate({
        to: "/executions/$executionId",
        params: { executionId: data.executionId },
      });
    },
  });

  return (
    <div className="max-w-5xl mx-auto w-full px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-100">Workflows</h1>
        <button
          onClick={() => createMutation.mutate()}
          disabled={createMutation.isPending}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-900/30"
        >
          {createMutation.isPending ? "Creating..." : "New Workflow"}
        </button>
      </div>

      {workflows.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg">No workflows yet</p>
          <p className="text-sm mt-1 text-gray-600">Create your first workflow to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workflows.map((w) => (
            <WorkflowCard
              key={w.id}
              workflow={w}
              onDelete={(id) => deleteMutation.mutate(id)}
              onExecute={(id) => executeMutation.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
