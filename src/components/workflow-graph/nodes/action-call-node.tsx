"use client";

import { memo, useMemo } from "react";
import { VoiceWaveIcon } from "@/components/brand-icons";
import { NodeField, NodeSelect, NodeShell } from "../node-shell";
import { useWorkflowGraphContext } from "../graph-context";
import type { WorkflowActionCallNodeData } from "@/types/domain";

export const ActionCallNode = memo(function ActionCallNode({
  id,
  data,
}: {
  id: string;
  data: WorkflowActionCallNodeData;
}) {
  const { promptBlocks, deleteNode, updateNodeData } =
    useWorkflowGraphContext();

  const selected = useMemo(
    () => promptBlocks.find((b) => b.id === data.promptBlockId) ?? null,
    [promptBlocks, data.promptBlockId]
  );

  return (
    <NodeShell
      id={id}
      icon={VoiceWaveIcon}
      label="Voice Call"
      accent="blue"
      width={250}
      onDelete={deleteNode}
    >
      <NodeField label="Prompt Tag">
        <NodeSelect
          value={data.promptBlockId ?? ""}
          onChange={(e) =>
            updateNodeData(id, { promptBlockId: e.target.value || null })
          }
        >
          <option value="">Select a prompt...</option>
          {promptBlocks.map((block) => (
            <option key={block.id} value={block.id}>
              {block.name}
            </option>
          ))}
        </NodeSelect>
      </NodeField>
      {selected && (
        <p className="line-clamp-2 rounded-md bg-slate-100 px-2 py-1 text-[11px] leading-snug text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
          {selected.textContent}
        </p>
      )}
    </NodeShell>
  );
});
