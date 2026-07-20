"use client";

import { useState } from "react";
import { Plus, Trash2, Workflow as WorkflowIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { isCatchAllWorkflow } from "@/lib/workflow-match";
import type { WorkflowGraphDTO } from "@/types/domain";

interface WorkflowListPanelProps {
  workflows: WorkflowGraphDTO[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string) => void;
  onDelete: (id: string) => void;
  creating: boolean;
}

function scopeLabel(workflow: WorkflowGraphDTO): string {
  if (isCatchAllWorkflow(workflow.nodes)) return "Standard";
  return workflow.suppressCatchAll
    ? "Filtered · overrides"
    : "Filtered · + standard";
}

export function WorkflowListPanel({
  workflows,
  selectedId,
  onSelect,
  onCreate,
  onDelete,
  creating,
}: WorkflowListPanelProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [draftName, setDraftName] = useState("");

  function submitNewWorkflow() {
    const name = draftName.trim();
    if (!name) return;
    onCreate(name);
    setDraftName("");
    setIsAdding(false);
  }

  return (
    <div className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-card">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-3">
        <span className="text-sm font-semibold text-foreground">
          Workflows
        </span>
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          onClick={() => setIsAdding((v) => !v)}
          aria-label="New workflow"
        >
          <Plus className="size-3.5" />
        </Button>
      </div>

      {isAdding && (
        <div className="flex flex-col gap-2 border-b border-border p-3">
          <Input
            autoFocus
            placeholder="Workflow name"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitNewWorkflow();
              if (e.key === "Escape") setIsAdding(false);
            }}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              className="flex-1"
              disabled={!draftName.trim() || creating}
              onClick={submitNewWorkflow}
            >
              Create
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setIsAdding(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-2">
        {workflows.length === 0 && !isAdding && (
          <p className="p-3 text-center text-xs text-muted-foreground">
            No workflows yet. Create one to start building a call flow.
          </p>
        )}
        <ul className="flex flex-col gap-1">
          {workflows.map((workflow) => (
            <li key={workflow.id}>
              {/* A `<div role="button">`, not a real `<button>`, because it
                  contains the nested delete `<button>` below -- browsers
                  disallow (and React hydration rejects) button-in-button. */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => onSelect(workflow.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(workflow.id);
                  }
                }}
                className={cn(
                  "group flex w-full cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors",
                  workflow.id === selectedId
                    ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                    : "border-transparent hover:border-border hover:bg-muted/50"
                )}
              >
                <WorkflowIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {workflow.name}
                  </span>
                  <span className="mt-0.5 flex flex-col gap-0.5 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-block size-1.5 rounded-full",
                          workflow.isActive ? "bg-emerald-500" : "bg-slate-400"
                        )}
                      />
                      {workflow.isActive ? "Active" : "Inactive"} ·{" "}
                      {workflow.nodes.length} node
                      {workflow.nodes.length === 1 ? "" : "s"}
                    </span>
                    <span className="truncate text-[10px] text-muted-foreground/90">
                      {scopeLabel(workflow)}
                    </span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(workflow.id);
                  }}
                  className="shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                  aria-label={`Delete ${workflow.name}`}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
