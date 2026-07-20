"use client";

import type { ComponentType, SVGProps } from "react";
import { Handle, Position } from "@xyflow/react";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export type NodeAccent =
  | "violet"
  | "blue"
  | "amber"
  | "emerald"
  | "fuchsia"
  | "green"
  | "teal"
  | "rose";

const ACCENT: Record<
  NodeAccent,
  { bar: string; icon: string; dot: string }
> = {
  violet: {
    bar: "bg-violet-500",
    icon: "text-violet-500 dark:text-violet-400",
    dot: "!bg-violet-500",
  },
  blue: {
    bar: "bg-sky-500",
    icon: "text-sky-500 dark:text-sky-400",
    dot: "!bg-sky-500",
  },
  amber: {
    bar: "bg-amber-500",
    icon: "text-amber-500 dark:text-amber-400",
    dot: "!bg-amber-500",
  },
  emerald: {
    bar: "bg-emerald-500",
    icon: "text-emerald-500 dark:text-emerald-400",
    dot: "!bg-emerald-500",
  },
  fuchsia: {
    bar: "bg-fuchsia-500",
    icon: "text-fuchsia-500 dark:text-fuchsia-400",
    dot: "!bg-fuchsia-500",
  },
  green: {
    bar: "bg-green-500",
    icon: "text-green-600 dark:text-green-400",
    dot: "!bg-green-500",
  },
  teal: {
    bar: "bg-teal-500",
    icon: "text-teal-600 dark:text-teal-400",
    dot: "!bg-teal-500",
  },
  rose: {
    bar: "bg-rose-500",
    icon: "text-rose-500 dark:text-rose-400",
    dot: "!bg-rose-500",
  },
};

interface NodeShellProps {
  id: string;
  icon: IconComponent;
  label: string;
  accent: NodeAccent;
  hasInput?: boolean;
  hasOutput?: boolean;
  width?: number;
  onDelete: (id: string) => void;
  children?: React.ReactNode;
}

/** Shared "flow block" card chrome used by every workflow node type. */
export function NodeShell({
  id,
  icon: Icon,
  label,
  accent,
  hasInput = true,
  hasOutput = true,
  width = 250,
  onDelete,
  children,
}: NodeShellProps) {
  const colors = ACCENT[accent];
  return (
    <div
      style={{ width }}
      className="group relative rounded-xl border border-slate-200 bg-white text-slate-700 shadow-lg shadow-slate-900/5 dark:border-slate-700/70 dark:bg-slate-900/95 dark:text-slate-100 dark:shadow-black/40"
    >
      {hasInput && (
        <Handle
          type="target"
          position={Position.Left}
          className={cn(
            "!h-3.5 !w-3.5 !border-2 !border-white before:absolute before:-inset-2.5 before:content-[''] dark:!border-slate-900",
            colors.dot
          )}
        />
      )}
      <div className={cn("h-1 w-full rounded-t-xl", colors.bar)} />
      <div className="flex items-center justify-between gap-2 px-3 pt-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Icon className={cn("size-3.5 shrink-0", colors.icon)} />
          <span className="truncate text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-300">
            {label}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onDelete(id)}
          className="nodrag rounded p-0.5 text-slate-400 opacity-0 transition-opacity hover:bg-slate-100 hover:text-slate-700 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label={`Delete ${label} node`}
        >
          <X className="size-3" />
        </button>
      </div>
      {/* Intentionally NOT `nodrag`: clicking any blank space in the node
          body (labels, gaps, padding) should drag the whole node. Only the
          leaf form controls below opt back into `nodrag`. */}
      <div className="flex flex-col gap-2 px-3 pt-2 pb-3">{children}</div>
      {hasOutput && (
        <Handle
          type="source"
          position={Position.Right}
          className={cn(
            "!h-3.5 !w-3.5 !border-2 !border-white before:absolute before:-inset-2.5 before:content-[''] dark:!border-slate-900",
            colors.dot
          )}
        />
      )}
    </div>
  );
}

/** Compact labeled field row used inside node bodies. */
export function NodeField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}

/** Theme-aware `<select>` sized for node bodies. */
export function NodeSelect({
  className,
  children,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <div className="nodrag relative">
      <select
        className={cn(
          "h-7 w-full appearance-none rounded-md border border-slate-200 bg-slate-50 px-2 pr-6 text-xs text-slate-700 outline-none transition-colors focus-visible:border-slate-400 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus-visible:border-slate-400",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-1.5 size-3 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
    </div>
  );
}

export function NodeInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "nodrag h-7 w-full rounded-md border border-slate-200 bg-slate-50 px-2 text-xs text-slate-700 outline-none transition-colors focus-visible:border-slate-400 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus-visible:border-slate-400",
        className
      )}
      {...props}
    />
  );
}

export function NodeTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "nodrag min-h-[64px] w-full resize-y rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs leading-snug text-slate-700 outline-none transition-colors focus-visible:border-slate-400 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus-visible:border-slate-400",
        className
      )}
      {...props}
    />
  );
}

export function NodeCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        "nodrag flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
        checked
          ? "border-slate-400 bg-slate-200 text-slate-900 dark:border-slate-500 dark:bg-slate-700 dark:text-slate-50"
          : "border-slate-200 bg-slate-50 text-slate-500 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:text-slate-200"
      )}
    >
      <span
        className={cn(
          "flex size-3 items-center justify-center rounded-sm border",
          checked
            ? "border-slate-600 bg-slate-600 text-white dark:border-slate-300 dark:bg-slate-300 dark:text-slate-900"
            : "border-slate-300 dark:border-slate-600"
        )}
      >
        {checked && <span className="text-[8px] leading-none">✓</span>}
      </span>
      {label}
    </button>
  );
}
