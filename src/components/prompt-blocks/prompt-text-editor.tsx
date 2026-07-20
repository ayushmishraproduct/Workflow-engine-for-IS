"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import { tokenizePromptText } from "@/lib/prompt-variables";

interface PromptTextEditorProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  invalid?: boolean;
}

// Both the overlay and the textarea share this exact box model so that the
// colored overlay text lines up character-for-character with the invisible
// (but still natively editable/selectable) textarea text on top of it.
const SHARED_TEXT_CLASSES =
  "whitespace-pre-wrap break-words font-mono text-sm leading-6 p-3";

/**
 * A `<textarea>` with real-time syntax highlighting: `{{variable}}` tokens
 * are colored blue when they reference a system-approved variable, and red
 * when they don't. Implemented with the classic "transparent textarea over
 * a styled overlay" technique so the browser keeps handling all native text
 * editing (caret, selection, IME, undo history) while a perfectly aligned
 * read-only layer underneath renders the highlighted text.
 */
export function PromptTextEditor({
  id,
  value,
  onChange,
  placeholder,
  rows = 6,
  invalid,
}: PromptTextEditorProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const segments = tokenizePromptText(value);

  function syncScroll() {
    if (overlayRef.current && textareaRef.current) {
      overlayRef.current.scrollTop = textareaRef.current.scrollTop;
      overlayRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  }

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-lg border border-input bg-transparent transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
        invalid && "border-destructive focus-within:ring-destructive/20"
      )}
    >
      <div
        ref={overlayRef}
        aria-hidden
        className={cn(
          SHARED_TEXT_CLASSES,
          "pointer-events-none absolute inset-0 overflow-auto text-foreground"
        )}
        style={{ minHeight: `${rows * 1.5}rem` }}
      >
        {segments.length === 0 ? (
          <span className="text-muted-foreground">{placeholder}</span>
        ) : (
          segments.map((segment, i) =>
            segment.type === "text" ? (
              <span key={i}>{segment.value}</span>
            ) : (
              <span
                key={i}
                className={cn(
                  "rounded px-0.5",
                  segment.valid
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                    : "bg-red-100 text-red-700 underline decoration-red-500 decoration-wavy dark:bg-red-950 dark:text-red-300"
                )}
              >
                {segment.raw}
              </span>
            )
          )
        )}
        {/* Trailing newline padding so the overlay never collapses shorter
            than the textarea when the value ends with a newline. */}
        {value.endsWith("\n") ? "\u00A0" : null}
      </div>
      <textarea
        ref={textareaRef}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={syncScroll}
        placeholder={placeholder}
        rows={rows}
        spellCheck={false}
        className={cn(
          SHARED_TEXT_CLASSES,
          "relative w-full resize-y bg-transparent text-transparent caret-foreground outline-none placeholder:text-transparent"
        )}
      />
    </div>
  );
}
