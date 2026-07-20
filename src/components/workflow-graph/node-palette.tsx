"use client";

import { Plus } from "lucide-react";
import { NODE_PALETTE } from "./node-registry";
import type { WorkflowNodeType } from "@/types/domain";

interface NodePaletteProps {
  onAdd: (type: WorkflowNodeType) => void;
}

/** Floating toolbar of "+ Node" buttons rendered as a React Flow Panel. */
export function NodePalette({ onAdd }: NodePaletteProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 p-1.5 shadow-lg shadow-slate-900/10 dark:border-slate-700/70 dark:bg-slate-900/95 dark:shadow-black/40">
      {NODE_PALETTE.map((entry) => (
        <button
          key={entry.type}
          type="button"
          title={entry.description}
          onClick={() => onAdd(entry.type)}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-100 dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-700"
        >
          <Plus className="size-3 text-slate-400" />
          <entry.icon className="size-3.5" />
          {entry.label}
        </button>
      ))}
    </div>
  );
}
