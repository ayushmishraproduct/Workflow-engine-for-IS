"use client";

import { forwardRef, useCallback, useImperativeHandle } from "react";
import { useTheme } from "next-themes";
import { useHasMounted } from "@/lib/use-has-mounted";
import {
  addEdge,
  Background,
  BackgroundVariant,
  Controls,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { nodeTypes, NODE_PALETTE } from "./node-registry";
import { NodePalette } from "./node-palette";
import { WorkflowGraphProvider } from "./graph-context";
import { DeletableEdge } from "./edges/deletable-edge";
import {
  buildFlowEdge,
  buildNodeTypeMap,
} from "./edge-styles";
import type {
  GileLookupsDTO,
  PromptBlockDTO,
  WhatsAppTemplateDTO,
  WorkflowGraphDTO,
  WorkflowNodeType,
} from "@/types/domain";

const edgeTypes = { default: DeletableEdge };

function toFlowEdges(
  graph: WorkflowGraphDTO,
  flowNodes?: Array<{ id: string; type: WorkflowNodeType }>
): Edge[] {
  const nodeTypeById = buildNodeTypeMap(
    flowNodes ??
      graph.nodes.map((node) => ({ id: node.id, type: node.type }))
  );
  return graph.edges.map((edge) => buildFlowEdge(edge, nodeTypeById));
}

export interface WorkflowCanvasHandle {
  getGraph: () => {
    nodes: Array<{
      id: string;
      type: WorkflowNodeType;
      position: { x: number; y: number };
      data: unknown;
    }>;
    edges: Array<{ id: string; source: string; target: string }>;
  };
  loadGraph: (graph: {
    nodes: Array<{
      id: string;
      type: WorkflowNodeType;
      position: { x: number; y: number };
      data: unknown;
    }>;
    edges: Array<{ id: string; source: string; target: string }>;
  }) => void;
}

interface WorkflowCanvasProps {
  graph: WorkflowGraphDTO;
  gileLookups: GileLookupsDTO;
  promptBlocks: PromptBlockDTO[];
  whatsAppTemplates: WhatsAppTemplateDTO[];
  onDirty?: () => void;
}

function toFlowNodes(graph: WorkflowGraphDTO): Node[] {
  return graph.nodes.map((node) => ({
    id: node.id,
    type: node.type,
    position: node.position,
    data: (node.data ?? {}) as Record<string, unknown>,
  }));
}

export const WorkflowCanvas = forwardRef<
  WorkflowCanvasHandle,
  WorkflowCanvasProps
>(function WorkflowCanvas(props, ref) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner {...props} forwardedRef={ref} />
    </ReactFlowProvider>
  );
});

function WorkflowCanvasInner({
  graph,
  gileLookups,
  promptBlocks,
  whatsAppTemplates,
  onDirty,
  forwardedRef,
}: WorkflowCanvasProps & {
  forwardedRef: React.ForwardedRef<WorkflowCanvasHandle>;
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(
    toFlowNodes(graph)
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(
    toFlowEdges(graph)
  );

  // `resolvedTheme` is undefined until mounted; default to dark so the very
  // first paint doesn't flash the light palette before hydration settles.
  const { resolvedTheme } = useTheme();
  const mounted = useHasMounted();
  const isLight = mounted && resolvedTheme === "light";

  useImperativeHandle(
    forwardedRef,
    () => ({
      getGraph: () => ({
        nodes: nodes.map((node) => ({
          id: node.id,
          type: node.type as WorkflowNodeType,
          position: node.position,
          data: node.data,
        })),
        edges: edges.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
        })),
      }),
      loadGraph: (graph) => {
        const nextNodes = graph.nodes.map((node) => ({
          id: node.id,
          type: node.type,
          position: node.position,
          data: (node.data ?? {}) as Record<string, unknown>,
        }));
        setNodes(nextNodes);
        setEdges(
          graph.edges.map((edge) =>
            buildFlowEdge(
              edge,
              buildNodeTypeMap(
                nextNodes.map((node) => ({
                  id: node.id,
                  type: node.type,
                }))
              )
            )
          )
        );
        onDirty?.();
      },
    }),
    [nodes, edges, setNodes, setEdges, onDirty]
  );

  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      onNodesChange(changes);
      // React Flow emits "dimensions" changes the first time it measures
      // each node (on mount / whenever content resizes) and "select"
      // changes just for click-to-select -- neither represents an actual
      // edit, so they shouldn't flip the workflow into an "unsaved" state.
      const isMeaningful = changes.some(
        (change) => change.type !== "dimensions" && change.type !== "select"
      );
      if (isMeaningful) onDirty?.();
    },
    [onNodesChange, onDirty]
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      onEdgesChange(changes);
      const isMeaningful = changes.some((change) => change.type !== "select");
      if (isMeaningful) onDirty?.();
    },
    [onEdgesChange, onDirty]
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      const nodeTypeById = buildNodeTypeMap(
        nodes.map((node) => ({
          id: node.id,
          type: node.type as WorkflowNodeType,
        }))
      );
      setEdges((eds) =>
        addEdge(
          buildFlowEdge(
            {
              id: crypto.randomUUID(),
              source: connection.source,
              target: connection.target,
            },
            nodeTypeById
          ),
          eds
        )
      );
      onDirty?.();
    },
    [nodes, setEdges, onDirty]
  );

  const updateNodeData = useCallback(
    (nodeId: string, patch: Record<string, unknown>) => {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, ...patch } }
            : node
        )
      );
      onDirty?.();
    },
    [setNodes, onDirty]
  );

  const deleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((node) => node.id !== nodeId));
      setEdges((eds) =>
        eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
      );
      onDirty?.();
    },
    [setNodes, setEdges, onDirty]
  );

  const deleteEdge = useCallback(
    (edgeId: string) => {
      setEdges((eds) => eds.filter((edge) => edge.id !== edgeId));
      onDirty?.();
    },
    [setEdges, onDirty]
  );

  const addNode = useCallback(
    (type: WorkflowNodeType) => {
      const entry = NODE_PALETTE_LOOKUP[type];
      const id = crypto.randomUUID();
      setNodes((nds) => [
        ...nds,
        {
          id,
          type,
          // Generous spacing: the tallest node (Filter, with its cascading
          // GILE dropdowns + checkbox rows) is ~260px tall, so a tight grid
          // here would leave newly-added nodes overlapping each other.
          position: {
            x: 60 + (nds.length % 4) * 320,
            y: 60 + Math.floor(nds.length / 4) * 320,
          },
          data: entry.defaultData() as Record<string, unknown>,
        },
      ]);
      onDirty?.();
    },
    [setNodes, onDirty]
  );

  return (
    <WorkflowGraphProvider
      value={{
        gileLookups,
        promptBlocks,
        whatsAppTemplates,
        updateNodeData,
        deleteNode,
        deleteEdge,
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={handleConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        deleteKeyCode={["Backspace", "Delete"]}
        fitView
        fitViewOptions={{ padding: 0.15, minZoom: 0.08 }}
        minZoom={0.15}
        maxZoom={1.5}
        onlyRenderVisibleElements
        nodesDraggable
        elevateNodesOnSelect={false}
        // Handles are small so a connection attempt "snaps" to the nearest
        // one within this radius (in canvas px), making it far easier to
        // land a connection without pixel-perfect aim.
        connectionRadius={40}
        proOptions={{ hideAttribution: true }}
        colorMode={isLight ? "light" : "dark"}
        className="!bg-slate-50 dark:!bg-slate-950"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={3}
          color={isLight ? "#c2ccdf" : "#3d4759"}
        />
        <Controls
          position="bottom-left"
          showInteractive={false}
          className="[&_button]:!border-slate-200 [&_button]:!bg-white [&_button]:!fill-slate-600 [&_button:hover]:!bg-slate-100 dark:[&_button]:!border-slate-700 dark:[&_button]:!bg-slate-900 dark:[&_button]:!fill-slate-300 dark:[&_button:hover]:!bg-slate-800"
        />
        <Panel position="top-left">
          <NodePalette onAdd={addNode} />
        </Panel>
      </ReactFlow>
    </WorkflowGraphProvider>
  );
}

const NODE_PALETTE_LOOKUP = Object.fromEntries(
  NODE_PALETTE.map((entry) => [entry.type, entry])
) as Record<WorkflowNodeType, (typeof NODE_PALETTE)[number]>;
