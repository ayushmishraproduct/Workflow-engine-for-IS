import type { Edge } from "@xyflow/react";
import type { WorkflowNodeType } from "@/types/domain";

export type WorkflowEdgeKind = "nudge" | "funnel";

export const NUDGE_EDGE_STYLE = {
  stroke: "#64748b",
  strokeWidth: 1.75,
} as const;

export const FUNNEL_EDGE_STYLE = {
  stroke: "#8b5cf6",
  strokeWidth: 2.25,
  strokeDasharray: "10 5",
} as const;

export function inferWorkflowEdgeKind(
  source: string,
  target: string,
  nodeTypeById: Map<string, WorkflowNodeType>
): WorkflowEdgeKind {
  const sourceType = nodeTypeById.get(source);
  const targetType = nodeTypeById.get(target);
  if (sourceType === "TRIGGER" && targetType === "TRIGGER") {
    return "funnel";
  }
  return "nudge";
}

export function buildFlowEdge(
  edge: { id: string; source: string; target: string },
  nodeTypeById: Map<string, WorkflowNodeType>
): Edge {
  const kind = inferWorkflowEdgeKind(edge.source, edge.target, nodeTypeById);
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    data: { kind },
    style: kind === "funnel" ? { ...FUNNEL_EDGE_STYLE } : { ...NUDGE_EDGE_STYLE },
  };
}

export function buildNodeTypeMap(
  nodes: Array<{ id: string; type: WorkflowNodeType }>
): Map<string, WorkflowNodeType> {
  return new Map(nodes.map((node) => [node.id, node.type]));
}
