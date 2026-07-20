"use client";

import { memo, useMemo } from "react";
import { ChatCheckIcon } from "@/components/brand-icons";
import { NodeField, NodeSelect, NodeShell } from "../node-shell";
import { useWorkflowGraphContext } from "../graph-context";
import type { WorkflowActionWhatsAppNodeData } from "@/types/domain";

const CATEGORY_LABEL: Record<string, string> = {
  MARKETING: "Marketing",
  UTILITY: "Utility",
  AUTHENTICATION: "Authentication",
};

export const WhatsAppNode = memo(function WhatsAppNode({
  id,
  data,
}: {
  id: string;
  data: WorkflowActionWhatsAppNodeData;
}) {
  const { whatsAppTemplates, deleteNode, updateNodeData } =
    useWorkflowGraphContext();

  const selected = useMemo(
    () => whatsAppTemplates.find((t) => t.id === data.templateId) ?? null,
    [whatsAppTemplates, data.templateId]
  );

  return (
    <NodeShell
      id={id}
      icon={ChatCheckIcon}
      label="WhatsApp Message"
      accent="green"
      width={260}
      onDelete={deleteNode}
    >
      <NodeField label="Template (Meta-registered)">
        <NodeSelect
          value={data.templateId ?? ""}
          onChange={(e) =>
            updateNodeData(id, { templateId: e.target.value || null })
          }
        >
          <option value="">Select a template...</option>
          {whatsAppTemplates.map((template) => (
            <option
              key={template.id}
              value={template.id}
              disabled={template.status !== "APPROVED"}
            >
              {template.name}
              {template.status !== "APPROVED" ? ` (${template.status})` : ""}
            </option>
          ))}
        </NodeSelect>
      </NodeField>
      {selected && (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-green-700 uppercase dark:bg-green-950 dark:text-green-400">
              {CATEGORY_LABEL[selected.category] ?? selected.category}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              {selected.language}
            </span>
          </div>
          <p className="line-clamp-2 rounded-md bg-slate-100 px-2 py-1 text-[11px] leading-snug text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            {selected.bodyPreview}
          </p>
        </div>
      )}
      {whatsAppTemplates.length === 0 && (
        <p className="text-[10px] leading-snug text-amber-600 dark:text-amber-400">
          No approved templates found. Templates are managed in Meta
          WhatsApp Manager.
        </p>
      )}
    </NodeShell>
  );
});
