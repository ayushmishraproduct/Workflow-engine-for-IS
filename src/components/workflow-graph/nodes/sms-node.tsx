"use client";

import { memo } from "react";
import { SmsBubbleIcon } from "@/components/brand-icons";
import { NodeField, NodeShell, NodeTextarea } from "../node-shell";
import { useWorkflowGraphContext } from "../graph-context";
import type { WorkflowActionSmsNodeData } from "@/types/domain";

export const SmsNode = memo(function SmsNode({
  id,
  data,
}: {
  id: string;
  data: WorkflowActionSmsNodeData;
}) {
  const { deleteNode, updateNodeData } = useWorkflowGraphContext();
  const body = data.body ?? "";

  return (
    <NodeShell
      id={id}
      icon={SmsBubbleIcon}
      label="Send SMS"
      accent="teal"
      width={280}
      onDelete={deleteNode}
    >
      <NodeField label="Message body">
        <NodeTextarea
          value={body}
          placeholder="Hi {{customer_name}}, …"
          maxLength={1000}
          onChange={(e) => updateNodeData(id, { body: e.target.value })}
        />
      </NodeField>
      <p className="text-[10px] text-slate-400 dark:text-slate-500">
        {body.length}/1000 · use {"{{variable}}"} tokens
      </p>
    </NodeShell>
  );
});
