"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from "@xyflow/react";
import { X } from "lucide-react";
import { useWorkflowGraphContext } from "../graph-context";

/**
 * Default edge type for the workflow canvas. Renders a normal bezier
 * connector, but shows a small "x" button at its midpoint on hover/select
 * so a link between nodes can be removed without needing to know the
 * (undiscoverable) select-then-press-Backspace keyboard shortcut.
 */
export function DeletableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  selected,
  data,
}: EdgeProps) {
  const { deleteEdge } = useWorkflowGraphContext();
  const isFunnel = data?.kind === "funnel";
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          strokeWidth: selected
            ? isFunnel
              ? 3
              : 2.5
            : isFunnel
              ? 2.25
              : 1.75,
        }}
        className={
          isFunnel
            ? "[&.selected]:!stroke-violet-300"
            : "[&.selected]:!stroke-sky-400"
        }
      />
      <EdgeLabelRenderer>
        <button
          type="button"
          title="Remove connection"
          aria-label="Remove connection"
          onClick={(event) => {
            event.stopPropagation();
            deleteEdge(id);
          }}
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
          }}
          className="nodrag nopan pointer-events-auto absolute flex size-5 items-center justify-center rounded-full border border-border bg-card text-muted-foreground opacity-60 shadow-sm transition-opacity hover:!opacity-100 hover:border-destructive hover:text-destructive data-[selected=true]:opacity-100 data-[selected=true]:border-sky-400 data-[selected=true]:text-sky-500"
          data-selected={selected}
        >
          <X className="size-3" />
        </button>
      </EdgeLabelRenderer>
    </>
  );
}
