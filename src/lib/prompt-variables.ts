import { SYSTEM_VARIABLES, type SystemVariable } from "@/types/domain";
import { extractVariables } from "@/lib/validation/schemas";

export { SYSTEM_VARIABLES };
export type { SystemVariable };

/** Human-friendly labels for the system-approved prompt variables. */
export const SYSTEM_VARIABLE_LABELS: Record<SystemVariable, string> = {
  customer_name: "Customer Name",
  student_name: "Student Name",
  group_name: "Group Name",
  institute_name: "Institute Name",
  current_stage: "Current Stage",
  pending_amount: "Pending Amount",
  due_date: "Due Date",
};

export function isSystemVariable(name: string): name is SystemVariable {
  return (SYSTEM_VARIABLES as readonly string[]).includes(name);
}

/** Falls back to a title-cased rendering of unknown/unapproved variable names. */
export function humanizeVariable(name: string): string {
  if (isSystemVariable(name)) return SYSTEM_VARIABLE_LABELS[name];
  return name
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export type PromptTextSegment =
  | { type: "text"; value: string }
  | { type: "variable"; name: string; raw: string; valid: boolean };

/**
 * Splits prompt text into plain-text and `{{variable}}` segments for
 * rendering as inline tags/pills. Segments preserve enough information
 * (`raw`) to reconstruct the exact original string.
 */
export function tokenizePromptText(text: string): PromptTextSegment[] {
  const segments: PromptTextSegment[] = [];
  const pattern = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    segments.push({
      type: "variable",
      name: match[1],
      raw: match[0],
      valid: isSystemVariable(match[1]),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return segments;
}

export function findUnapprovedVariables(text: string): string[] {
  return extractVariables(text).filter((name) => !isSystemVariable(name));
}
