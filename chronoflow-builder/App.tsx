import React, { useState, useCallback } from 'react';
import { ReactFlowProvider } from 'reactflow';
import { NavigationRail } from './components/NavigationRail';
import { Sidebar } from './components/Sidebar';
import { FlowCanvas } from './components/FlowCanvas';
import { PropertiesPanel } from './components/PropertiesPanel';
import { NodeData } from './types';
import { initialNodes, initialEdges } from './constants';
import { 
  Node, 
  Edge, 
  useNodesState, 
  useEdgesState, 
  Connection, 
  addEdge 
} from 'reactflow';

const App: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('3'); // Default select "Send Email Digest" for demo

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const handleNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const handlePaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const getSelectedNodeData = (): NodeData | null => {
    if (!selectedNodeId) return null;
    const node = nodes.find((n) => n.id === selectedNodeId);
    return node ? (node.data as NodeData) : null;
  };

  const updateSelectedNodeData = (newData: Partial<NodeData>) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedNodeId) {
          return {
            ...node,
            data: { ...node.data, ...newData },
          };
        }
        return node;
      })
    );
  };

  return (
    <div className="flex h-screen w-screen bg-gray-950 text-white overflow-hidden font-sans">
      {/* Far Left Navigation Rail */}
      <NavigationRail />

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Components Sidebar */}
        <Sidebar />

        {/* Workflow Canvas */}
        <main className="flex-1 relative border-l border-r border-gray-800">
          <ReactFlowProvider>
            <FlowCanvas
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={handleNodeClick}
              onPaneClick={handlePaneClick}
            />
          </ReactFlowProvider>
          
          {/* Header Overlay */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center pointer-events-none">
            <div className="flex items-center space-x-2 pointer-events-auto">
              {/* Breadcrumb or Title could go here */}
            </div>
          </div>
        </main>

        {/* Right Properties Panel */}
        <PropertiesPanel
          selectedNodeData={getSelectedNodeData()}
          onUpdateData={updateSelectedNodeData}
        />
      </div>
    </div>
  );
};

export default App;