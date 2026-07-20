"use client";

import { useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { Label } from "@/components/ui/label";
import { StepBadge } from "@/components/ui/step-badge";
import { PromptTextEditor } from "@/components/prompt-blocks/prompt-text-editor";
import { VariablePill } from "@/components/prompt-blocks/variable-pill";
import {
  SYSTEM_VARIABLES,
  findUnapprovedVariables,
  humanizeVariable,
  tokenizePromptText,
} from "@/lib/prompt-variables";

interface PromptTextFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * The full prompt-text authoring experience: always-visible quick-insert
 * chips for the system-approved variables, the live-highlighting editor, a
 * rendered preview with variables shown as tags, and an inline error
 * summary for any unapproved variables (Module 2's save-time validation
 * requirement). Variables are surfaced as chips rather than tucked behind a
 * menu so there's nothing to "discover" -- what you can use is what you see.
 */
export function PromptTextField({ id, value, onChange }: PromptTextFieldProps) {
  // We insert at the *end* of the current text rather than tracking a live
  // caret offset. Because the editor is an overlay-highlighted textarea
  // (see PromptTextEditor), the underlying <textarea> DOM node still owns
  // the real caret/selection, so we reach into it directly for insertion.
  const containerRef = useRef<HTMLDivElement>(null);

  function insertVariable(name: string) {
    const textarea = containerRef.current?.querySelector("textarea");
    const token = `{{${name}}}`;
    if (!textarea) {
      onChange(`${value}${token}`);
      return;
    }
    const start = textarea.selectionStart ?? value.length;
    const end = textarea.selectionEnd ?? value.length;
    const nextValue = `${value.slice(0, start)}${token}${value.slice(end)}`;
    onChange(nextValue);
    requestAnimationFrame(() => {
      textarea.focus();
      const caret = start + token.length;
      textarea.setSelectionRange(caret, caret);
    });
  }

  const unapproved = findUnapprovedVariables(value);
  const segments = tokenizePromptText(value);

  return (
    <div className="flex flex-col gap-2" ref={containerRef}>
      <Label htmlFor={id} className="flex items-center gap-1.5">
        <StepBadge>2</StepBadge>
        Write it
      </Label>

      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/30 p-2">
        <span className="px-1 text-[11px] font-medium text-muted-foreground">
          Tap to insert:
        </span>
        {SYSTEM_VARIABLES.map((variable) => (
          <button
            key={variable}
            type="button"
            onClick={() => insertVariable(variable)}
            className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-950"
          >
            {humanizeVariable(variable)}
          </button>
        ))}
      </div>

      <PromptTextEditor
        id={id}
        value={value}
        onChange={onChange}
        placeholder="Hi {{student_name}}, we noticed your application at {{institute_name}} is incomplete..."
        invalid={unapproved.length > 0}
      />

      {unapproved.length > 0 && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
          <span>
            Unapproved variable{unapproved.length > 1 ? "s" : ""}:{" "}
            {unapproved.map((v) => `{{${v}}}`).join(", ")}. Only system-defined
            variables may be used; remove or replace these before saving.
          </span>
        </div>
      )}

      <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted/30 p-3">
        <span className="text-xs font-medium text-muted-foreground">Live Preview</span>
        <p className="text-sm leading-7 wrap-break-word">
          {value.length === 0 ? (
            <span className="text-muted-foreground italic">
              Nothing to preview yet — start typing above.
            </span>
          ) : (
            segments.map((segment, i) =>
              segment.type === "text" ? (
                <span key={i}>{segment.value}</span>
              ) : (
                <VariablePill key={i} name={segment.name} valid={segment.valid} />
              )
            )
          )}
        </p>
      </div>
    </div>
  );
}
