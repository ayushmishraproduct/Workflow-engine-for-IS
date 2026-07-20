"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface CollapsibleSectionProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  /** Shown inline next to the title, always visible (even collapsed). */
  summary?: React.ReactNode;
  /** Rendered on the header's right side; clicks inside it never toggle the section. */
  headerAction?: React.ReactNode;
  open: boolean;
  onToggle: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

/**
 * A card-styled disclosure section used to keep dense configuration forms
 * approachable: only the essentials are visible up front, with everything
 * else tucked behind a click and summarized in the collapsed header.
 */
export function CollapsibleSection({
  icon: Icon,
  title,
  description,
  summary,
  headerAction,
  open,
  onToggle,
  children,
  className,
}: CollapsibleSectionProps) {
  return (
    <div className={cn("rounded-xl border border-border bg-card", className)}>
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => onToggle(!open)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          aria-expanded={open}
        >
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              open ? "rotate-0" : "-rotate-90"
            )}
          />
          {Icon && <Icon className="size-4 shrink-0 text-primary" />}
          <span className="truncate text-sm font-semibold text-foreground">{title}</span>
          {!open && summary && (
            <span className="truncate text-xs text-muted-foreground">{summary}</span>
          )}
        </button>
        {headerAction && (
          <div onClick={(e) => e.stopPropagation()} className="shrink-0">
            {headerAction}
          </div>
        )}
      </div>
      {open && (
        <div className="flex flex-col gap-4 border-t border-border px-4 py-4">
          {description && <p className="-mt-1 text-sm text-muted-foreground">{description}</p>}
          {children}
        </div>
      )}
    </div>
  );
}
