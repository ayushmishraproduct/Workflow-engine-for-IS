"use client";

import { memo } from "react";
import { HourglassIcon } from "@/components/brand-icons";
import { NodeField, NodeInput, NodeShell } from "../node-shell";
import { useWorkflowGraphContext } from "../graph-context";
import type { WorkflowDelayNodeData } from "@/types/domain";

export const DelayNode = memo(function DelayNode({
  id,
  data,
}: {
  id: string;
  data: WorkflowDelayNodeData;
}) {
  const { deleteNode, updateNodeData } = useWorkflowGraphContext();

  return (
    <NodeShell
      id={id}
      icon={HourglassIcon}
      label="Delay"
      accent="amber"
      width={190}
      onDelete={deleteNode}
    >
      <NodeField label="Wait (minutes)">
        <NodeInput
          type="number"
          min={0}
          value={data.minutes}
          onChange={(e) =>
            updateNodeData(id, {
              minutes: Math.max(0, Number(e.target.value) || 0),
            })
          }
        />
      </NodeField>
    </NodeShell>
  );
});
