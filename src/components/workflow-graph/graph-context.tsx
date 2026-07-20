"use client";

import { createContext, useContext } from "react";
import type {
  GileLookupsDTO,
  PromptBlockDTO,
  WhatsAppTemplateDTO,
} from "@/types/domain";

/**
 * Custom node components only receive `{ id, data, selected }` from React
 * Flow, so lookups (GILE/prompt blocks) and mutation callbacks that every
 * node needs are threaded in via context instead of duplicating them into
 * every node's `data` payload.
 */
export interface WorkflowGraphContextValue {
  gileLookups: GileLookupsDTO;
  promptBlocks: PromptBlockDTO[];
  whatsAppTemplates: WhatsAppTemplateDTO[];
  updateNodeData: (nodeId: string, patch: Record<string, unknown>) => void;
  deleteNode: (nodeId: string) => void;
  deleteEdge: (edgeId: string) => void;
}

const WorkflowGraphContext = createContext<WorkflowGraphContextValue | null>(
  null
);

export function WorkflowGraphProvider({
  value,
  children,
}: {
  value: WorkflowGraphContextValue;
  children: React.ReactNode;
}) {
  return (
    <WorkflowGraphContext.Provider value={value}>
      {children}
    </WorkflowGraphContext.Provider>
  );
}

export function useWorkflowGraphContext(): WorkflowGraphContextValue {
  const ctx = useContext(WorkflowGraphContext);
  if (!ctx) {
    throw new Error(
      "useWorkflowGraphContext must be used within a WorkflowGraphProvider"
    );
  }
  return ctx;
}
