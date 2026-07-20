"use client";

import { memo } from "react";
import { MilestoneFlagIcon } from "@/components/brand-icons";
import { NodeField, NodeInput, NodeSelect, NodeShell } from "../node-shell";
import { useWorkflowGraphContext } from "../graph-context";
import type { WorkflowTriggerNodeData } from "@/types/domain";

function delayFieldLabel(timing: WorkflowTriggerNodeData["timing"]): string {
  switch (timing) {
    case "inactivity":
      return "Inactivity window (min)";
    default:
      return "Duration (min)";
  }
}

/** Timing options exposed in the stage gate / trigger editor. */
const TIMING_OPTIONS: Array<{
  value: WorkflowTriggerNodeData["timing"];
  label: string;
}> = [
  { value: "after", label: "After stage" },
  { value: "inactivity", label: "Stage inactivity" },
];

export const TriggerNode = memo(function TriggerNode({
  id,
  data,
}: {
  id: string;
  data: WorkflowTriggerNodeData;
}) {
  const { gileLookups, deleteNode, updateNodeData } =
    useWorkflowGraphContext();

  const isStageGate = data.isStageGate ?? Boolean(data.modeDelays);

  return (
    <NodeShell
      id={id}
      icon={MilestoneFlagIcon}
      label={isStageGate ? "Stage Gate" : "Stage Trigger"}
      accent="violet"
      hasInput={true}
      onDelete={deleteNode}
    >
      <NodeField label="Application Stage">
        <NodeSelect
          value={data.stageId ?? ""}
          onChange={(e) =>
            updateNodeData(id, { stageId: e.target.value || null })
          }
        >
          <option value="">Select a stage...</option>
          {gileLookups.stages.map((stage) => (
            <option key={stage.id} value={stage.id}>
              {stage.name}
            </option>
          ))}
        </NodeSelect>
      </NodeField>

      <div className="flex gap-2">
        <NodeField label="Timing">
          <NodeSelect
            value={data.timing === "before" ? "after" : data.timing}
            onChange={(e) =>
              updateNodeData(id, {
                timing: e.target.value as WorkflowTriggerNodeData["timing"],
              })
            }
          >
            {TIMING_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NodeSelect>
        </NodeField>
        <NodeField label={delayFieldLabel(data.timing)}>
          <NodeInput
            type="number"
            min={0}
            value={data.delayMinutes}
            onChange={(e) =>
              updateNodeData(id, {
                delayMinutes: Math.max(0, Number(e.target.value) || 0),
              })
            }
          />
        </NodeField>
      </div>

      {data.timing === "inactivity" && (
        <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
          Fires when the application stays on this stage longer than the window
          above without advancing.
        </p>
      )}

      {isStageGate && (
        <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
          Voice and WhatsApp nudges run in parallel from this stage. The funnel
          advances to the next stage via the forward link.
        </p>
      )}
    </NodeShell>
  );
});
