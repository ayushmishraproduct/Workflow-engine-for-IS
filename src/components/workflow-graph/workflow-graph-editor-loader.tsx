"use client";

import dynamic from "next/dynamic";
import type {
  GileLookupsDTO,
  PromptBlockDTO,
  WhatsAppTemplateDTO,
  WorkflowGraphDTO,
} from "@/types/domain";

/**
 * Lazy-load the React Flow editor so `/workflows` doesn't inflate the
 * initial compile of every other route, and so the heavy canvas only
 * mounts in the browser after a lightweight shell paints.
 */
const WorkflowGraphEditorView = dynamic(
  () =>
    import("./workflow-graph-editor-view").then(
      (mod) => mod.WorkflowGraphEditorView
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[calc(100vh-3.5rem)] min-h-[600px] w-full items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">
        Loading workflow canvas…
      </div>
    ),
  }
);

interface WorkflowGraphEditorLoaderProps {
  initialWorkflows: WorkflowGraphDTO[];
  promptBlocks: PromptBlockDTO[];
  gileLookups: GileLookupsDTO;
  whatsAppTemplates: WhatsAppTemplateDTO[];
}

export function WorkflowGraphEditorLoader(props: WorkflowGraphEditorLoaderProps) {
  return <WorkflowGraphEditorView {...props} />;
}
