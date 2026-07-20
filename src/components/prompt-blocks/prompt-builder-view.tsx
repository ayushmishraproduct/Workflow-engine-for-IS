"use client";

import { useMemo, useState, useTransition } from "react";
import { Blocks, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StepBadge } from "@/components/ui/step-badge";
import { PromptTextField } from "@/components/prompt-blocks/prompt-text-field";
import { VariablePill } from "@/components/prompt-blocks/variable-pill";
import { tokenizePromptText } from "@/lib/prompt-variables";
import {
  deletePromptBlockAction,
  savePromptBlockAction,
  updatePromptBlockAction,
} from "@/lib/actions/prompt-blocks.actions";
import type { PromptBlockDTO } from "@/types/domain";

interface PromptBuilderViewProps {
  initialBlocks: PromptBlockDTO[];
}

interface FormState {
  editingId: string | null;
  name: string;
  textContent: string;
}

const EMPTY_FORM: FormState = { editingId: null, name: "", textContent: "" };

export function PromptBuilderView({ initialBlocks }: PromptBuilderViewProps) {
  const [blocks, setBlocks] = useState<PromptBlockDTO[]>(initialBlocks);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isEditing = form.editingId !== null;

  function resetForm() {
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setFormError(null);
  }

  function loadIntoForm(block: PromptBlockDTO) {
    setForm({ editingId: block.id, name: block.name, textContent: block.textContent });
    setFieldErrors({});
    setFormError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    startTransition(async () => {
      const payload = { name: form.name, textContent: form.textContent };
      const result = form.editingId
        ? await updatePromptBlockAction(form.editingId, payload)
        : await savePromptBlockAction(payload);

      if (!result.success) {
        setFormError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setBlocks((prev) => {
        const exists = prev.some((b) => b.id === result.data.id);
        return exists
          ? prev.map((b) => (b.id === result.data.id ? result.data : b))
          : [result.data, ...prev];
      });
      resetForm();
    });
  }

  function handleDelete(id: string) {
    setDeletingId(id);
    startTransition(async () => {
      const result = await deletePromptBlockAction(id);
      setDeletingId(null);
      if (!result.success) {
        setFormError(result.error);
        return;
      }
      setBlocks((prev) => prev.filter((b) => b.id !== id));
      if (form.editingId === id) resetForm();
    });
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Blocks className="size-4 text-primary" />
              {isEditing ? "Edit Prompt Block" : "Create Prompt Block"}
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Build a reusable script component using static text and
              system-approved <code className="rounded bg-muted px-1 font-mono">{"{{variables}}"}</code>.
            </p>
          </div>
          {isEditing && (
            <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
              <X className="size-3.5" />
              Cancel edit
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="block-name" className="flex items-center gap-1.5">
                <StepBadge>1</StepBadge>
                Name it
              </Label>
              <Input
                id="block-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Aakash_Incomplete_Remind"
                aria-invalid={Boolean(fieldErrors.name)}
              />
              {fieldErrors.name?.map((msg) => (
                <p key={msg} className="text-xs text-destructive">
                  {msg}
                </p>
              ))}
            </div>

            <PromptTextField
              id="block-text"
              value={form.textContent}
              onChange={(textContent) => setForm((f) => ({ ...f, textContent }))}
            />
            {fieldErrors.textContent?.map((msg) => (
              <p key={msg} className="-mt-2 text-xs text-destructive">
                {msg}
              </p>
            ))}

            {formError && !fieldErrors.name && !fieldErrors.textContent && (
              <p className="text-sm text-destructive">{formError}</p>
            )}

            <div className="flex items-center gap-2 border-t border-border pt-4">
              <StepBadge>3</StepBadge>
              <Button type="submit" disabled={isPending}>
                {isEditing ? "Save Changes" : "Create Prompt Block"}
              </Button>
              {isEditing && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Discard
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            Saved Prompt Blocks ({blocks.length})
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Click a block to edit it, or drag its tag onto a retry step in the
          Workflow Designer.
        </p>
        <div className="flex flex-col gap-2">
          {blocks.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No prompt blocks yet. Create your first one to get started.
            </div>
          )}
          {blocks.map((block) => (
            <PromptBlockCard
              key={block.id}
              block={block}
              active={form.editingId === block.id}
              deleting={deletingId === block.id}
              onEdit={() => loadIntoForm(block)}
              onDelete={() => handleDelete(block.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PromptBlockCard({
  block,
  active,
  deleting,
  onEdit,
  onDelete,
}: {
  block: PromptBlockDTO;
  active: boolean;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const segments = useMemo(() => tokenizePromptText(block.textContent), [block.textContent]);

  return (
    <div
      onClick={onEdit}
      className={`group cursor-pointer rounded-lg border p-3 transition-colors ${
        active
          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
          : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
          <Blocks className="size-3.5 shrink-0 text-primary" />
          {block.name}
        </span>
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={`Edit ${block.name}`}
          >
            <Pencil className="size-3.5" />
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
            aria-label={`Delete ${block.name}`}
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>
      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
        {segments.map((segment, i) =>
          segment.type === "text" ? (
            <span key={i}>{segment.value}</span>
          ) : (
            <VariablePill key={i} name={segment.name} valid={segment.valid} className="mx-0" />
          )
        )}
      </p>
      {block.variablesList.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {block.variablesList.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              <Plus className="size-2.5" />
              {v}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
