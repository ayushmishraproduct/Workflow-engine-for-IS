"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { ClipboardCopy, ClipboardPaste, Loader2, Save, Waypoints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { WorkflowListPanel } from "./workflow-list-panel";
import { WorkflowCanvas, type WorkflowCanvasHandle } from "./workflow-canvas";
import {
  deleteWorkflowGraphAction,
  saveWorkflowGraphAction,
  updateWorkflowGraphAction,
} from "@/lib/actions/workflow-graph.actions";
import {
  copyWorkflowToClipboard,
  readWorkflowFromClipboard,
  remapWorkflowClipboard,
} from "@/lib/workflow-clipboard";
import { isCatchAllWorkflow } from "@/lib/workflow-match";
import type {
  GileLookupsDTO,
  PromptBlockDTO,
  WhatsAppTemplateDTO,
  WorkflowGraphDTO,
  WorkflowNodeDTO,
} from "@/types/domain";

interface WorkflowGraphEditorViewProps {
  initialWorkflows: WorkflowGraphDTO[];
  promptBlocks: PromptBlockDTO[];
  gileLookups: GileLookupsDTO;
  whatsAppTemplates: WhatsAppTemplateDTO[];
}

export function WorkflowGraphEditorView({
  initialWorkflows,
  promptBlocks,
  gileLookups,
  whatsAppTemplates,
}: WorkflowGraphEditorViewProps) {
  const [workflows, setWorkflows] = useState(initialWorkflows);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialWorkflows[0]?.id ?? null
  );
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, startCreating] = useTransition();
  const [isSaving, startSaving] = useTransition();
  const [clipboardMessage, setClipboardMessage] = useState<string | null>(null);

  const canvasRef = useRef<WorkflowCanvasHandle>(null);

  const selectedWorkflow = useMemo(
    () => workflows.find((w) => w.id === selectedId) ?? null,
    [workflows, selectedId]
  );

  const name = selectedWorkflow?.name ?? "";
  const isActive = selectedWorkflow?.isActive ?? true;
  const suppressCatchAll = selectedWorkflow?.suppressCatchAll ?? true;
  const [scopeIsCatchAll, setScopeIsCatchAll] = useState(() =>
    isCatchAllWorkflow(initialWorkflows[0]?.nodes ?? [])
  );

  // React-recommended "adjust state while rendering" pattern: reset the
  // per-workflow transient UI state exactly once when the selection
  // changes, without needing an effect (and its extra render pass).
  const [prevSelectedId, setPrevSelectedId] = useState(selectedId);
  if (selectedId !== prevSelectedId) {
    setPrevSelectedId(selectedId);
    setIsDirty(false);
    setError(null);
    setScopeIsCatchAll(
      isCatchAllWorkflow(
        workflows.find((w) => w.id === selectedId)?.nodes ?? []
      )
    );
  }

  function refreshScopeFromCanvas() {
    const graph = canvasRef.current?.getGraph();
    if (!graph) return;
    setScopeIsCatchAll(isCatchAllWorkflow(graph.nodes));
  }

  function patchSelectedWorkflow(patch: Partial<WorkflowGraphDTO>) {
    if (!selectedId) return;
    setWorkflows((prev) =>
      prev.map((w) => (w.id === selectedId ? { ...w, ...patch } : w))
    );
    setIsDirty(true);
  }

  function handleCreate(newName: string) {
    setError(null);
    startCreating(async () => {
      const result = await saveWorkflowGraphAction({
        name: newName,
        isActive: true,
        suppressCatchAll: true,
        nodes: [],
        edges: [],
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      setWorkflows((prev) => [result.data, ...prev]);
      setSelectedId(result.data.id);
    });
  }

  function handleDelete(id: string) {
    if (!window.confirm("Delete this workflow? This cannot be undone.")) {
      return;
    }
    startCreating(async () => {
      const result = await deleteWorkflowGraphAction(id);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setWorkflows((prev) => {
        const next = prev.filter((w) => w.id !== id);
        if (selectedId === id) {
          setSelectedId(next[0]?.id ?? null);
        }
        return next;
      });
    });
  }

  function handleSave() {
    if (!selectedWorkflow) return;
    const graph = canvasRef.current?.getGraph();
    if (!graph) return;
    setError(null);
    startSaving(async () => {
      const result = await updateWorkflowGraphAction(selectedWorkflow.id, {
        name,
        isActive,
        suppressCatchAll,
        nodes: graph.nodes,
        edges: graph.edges,
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      setWorkflows((prev) =>
        prev.map((w) => (w.id === result.data.id ? result.data : w))
      );
      setScopeIsCatchAll(isCatchAllWorkflow(result.data.nodes));
      setIsDirty(false);
    });
  }

  async function handleCopyWorkflow() {
    const graph = canvasRef.current?.getGraph();
    if (!graph || graph.nodes.length === 0) {
      setClipboardMessage("Nothing on the canvas to copy yet.");
      return;
    }
    try {
      await copyWorkflowToClipboard(graph.nodes, graph.edges);
      setClipboardMessage(`Copied ${graph.nodes.length} node(s) to clipboard.`);
      setError(null);
    } catch {
      setClipboardMessage("Could not copy — check browser clipboard permissions.");
    }
  }

  async function handlePasteWorkflow() {
    if (!selectedWorkflow) return;
    try {
      const payload = await readWorkflowFromClipboard();
      const graph = remapWorkflowClipboard(payload);
      if (graph.nodes.length === 0) {
        setClipboardMessage("Clipboard is empty or not a workflow.");
        return;
      }
      canvasRef.current?.loadGraph(graph);
      patchSelectedWorkflow({
        nodes: graph.nodes as WorkflowNodeDTO[],
        edges: graph.edges.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
        })),
      });
      setScopeIsCatchAll(isCatchAllWorkflow(graph.nodes));
      setClipboardMessage(
        `Pasted ${graph.nodes.length} node(s). Save to persist changes.`
      );
      setError(null);
    } catch {
      setClipboardMessage("Clipboard does not contain a valid workflow graph.");
    }
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-[600px] w-full overflow-hidden rounded-xl border border-border">
      <WorkflowListPanel
        workflows={workflows}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onCreate={handleCreate}
        onDelete={handleDelete}
        creating={isCreating}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {selectedWorkflow ? (
          <>
            <div className="flex flex-col gap-3 border-b border-border bg-card px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                  <Input
                    value={name}
                    onChange={(e) =>
                      patchSelectedWorkflow({ name: e.target.value })
                    }
                    className="max-w-xs font-medium"
                  />
                  <label className="flex shrink-0 items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Switch
                      checked={isActive}
                      onCheckedChange={(checked) =>
                        patchSelectedWorkflow({ isActive: checked })
                      }
                    />
                    {isActive ? "Active" : "Inactive"}
                  </label>
                  {isDirty && (
                    <span className="shrink-0 text-xs text-amber-600">
                      Unsaved changes
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleCopyWorkflow()}
                    title="Copy workflow graph to clipboard"
                  >
                    <ClipboardCopy className="size-3.5" />
                    Copy
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handlePasteWorkflow()}
                    title="Paste workflow graph from clipboard"
                  >
                    <ClipboardPaste className="size-3.5" />
                    Paste
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving || !isDirty}
                  >
                    {isSaving ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Save className="size-3.5" />
                    )}
                    Save workflow
                  </Button>
                </div>
              </div>

              {scopeIsCatchAll ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">
                    Standard flow
                  </span>
                  {" — "}
                  no Filter nodes, so this is the catch-all. It runs for leads
                  that are not claimed by a more specific filtered workflow.
                  Add a <span className="font-medium">Filter</span> block to
                  turn this into a case-specific flow (that also unlocks the
                  override toggle).
                </p>
              ) : (
                <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                  <div className="mb-2 text-xs">
                    <span className="font-medium text-foreground">
                      Filtered flow
                    </span>
                    <span className="text-muted-foreground">
                      {" — "}
                      scoped by Filter node(s) on the canvas
                    </span>
                  </div>
                  <label className="flex items-start gap-2.5 text-xs text-foreground">
                    <Switch
                      className="mt-0.5 shrink-0"
                      checked={suppressCatchAll}
                      onCheckedChange={(checked) =>
                        patchSelectedWorkflow({ suppressCatchAll: checked })
                      }
                    />
                    <span className="min-w-0">
                      <span className="font-medium">
                        Override standard flow when this matches
                      </span>
                      <span className="mt-0.5 block leading-snug text-muted-foreground">
                        {suppressCatchAll
                          ? "On: matching leads run only this flow — the standard catch-all is skipped."
                          : "Off: matching leads run this flow and the standard catch-all together."}
                      </span>
                    </span>
                  </label>
                </div>
              )}
            </div>
            {error && (
              <p className="border-b border-destructive/20 bg-destructive/10 px-4 py-2 text-xs text-destructive">
                {error}
              </p>
            )}
            {clipboardMessage && !error && (
              <p className="border-b border-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
                {clipboardMessage}
              </p>
            )}
            <div className="relative min-h-0 flex-1">
              {/* Absolutely-positioned so React Flow always gets a concrete
                  pixel height from its parent, instead of depending on a
                  flexbox `flex-1` chain resolving correctly on first paint. */}
              <div className="absolute inset-0">
                <WorkflowCanvas
                  key={selectedWorkflow.id}
                  ref={canvasRef}
                  graph={selectedWorkflow}
                  gileLookups={gileLookups}
                  promptBlocks={promptBlocks}
                  whatsAppTemplates={whatsAppTemplates}
                  onDirty={() => {
                    setIsDirty(true);
                    refreshScopeFromCanvas();
                  }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 bg-muted/20 text-center">
            <Waypoints className="size-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              No workflow selected
            </p>
            <p className="max-w-xs text-xs text-muted-foreground">
              Create a workflow from the sidebar to start wiring up triggers,
              filters, delays, and bot calls on the canvas.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
