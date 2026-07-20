"use client";

import { memo } from "react";
import { AgentHandoffIcon } from "@/components/brand-icons";
import { NodeShell } from "../node-shell";
import { useWorkflowGraphContext } from "../graph-context";
import type { WorkflowActionAssignAgentNodeData } from "@/types/domain";

export const AssignAgentNode = memo(function AssignAgentNode({
  id,
}: {
  id: string;
  data: WorkflowActionAssignAgentNodeData;
}) {
  const { deleteNode } = useWorkflowGraphContext();

  return (
    <NodeShell
      id={id}
      icon={AgentHandoffIcon}
      label="Assign to Agent"
      accent="amber"
      width={250}
      onDelete={deleteNode}
    >
      <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
        Hands the lead to a human agent via the auto-assign API. No extra
        configuration needed.
      </p>
    </NodeShell>
  );
});
