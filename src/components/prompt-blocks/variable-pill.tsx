import { AlertTriangle, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { humanizeVariable } from "@/lib/prompt-variables";

interface VariablePillProps {
  name: string;
  valid: boolean;
  className?: string;
}

/**
 * Renders a `{{variable}}` token as an inline visual tag: a blue pill with
 * a tag icon for system-approved variables, or a red pill with a warning
 * icon for unapproved ones.
 */
export function VariablePill({ name, valid, className }: VariablePillProps) {
  const Icon = valid ? Tag : AlertTriangle;
  return (
    <span
      title={valid ? `{{${name}}}` : `Unapproved variable: {{${name}}}`}
      className={cn(
        "mx-0.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 align-middle text-xs font-medium whitespace-nowrap",
        valid
          ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300"
          : "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
        className
      )}
    >
      <Icon className="size-3" />
      {humanizeVariable(name)}
    </span>
  );
}
