"use client";

import { memo } from "react";
import { MailEnvelopeIcon } from "@/components/brand-icons";
import {
  NodeField,
  NodeInput,
  NodeShell,
  NodeTextarea,
} from "../node-shell";
import { useWorkflowGraphContext } from "../graph-context";
import type { WorkflowActionEmailNodeData } from "@/types/domain";

export const EmailNode = memo(function EmailNode({
  id,
  data,
}: {
  id: string;
  data: WorkflowActionEmailNodeData;
}) {
  const { deleteNode, updateNodeData } = useWorkflowGraphContext();
  const subject = data.subject ?? "";
  const body = data.body ?? "";

  return (
    <NodeShell
      id={id}
      icon={MailEnvelopeIcon}
      label="Send Email"
      accent="rose"
      width={300}
      onDelete={deleteNode}
    >
      <NodeField label="Subject">
        <NodeInput
          value={subject}
          placeholder="Reminder for {{student_name}}"
          maxLength={200}
          onChange={(e) => updateNodeData(id, { subject: e.target.value })}
        />
      </NodeField>
      <NodeField label="Body">
        <NodeTextarea
          value={body}
          placeholder="Dear {{customer_name}}, …"
          maxLength={8000}
          rows={4}
          onChange={(e) => updateNodeData(id, { body: e.target.value })}
        />
      </NodeField>
      <p className="text-[10px] text-slate-400 dark:text-slate-500">
        Supports {"{{variable}}"} tokens from the system allow-list.
      </p>
    </NodeShell>
  );
});
