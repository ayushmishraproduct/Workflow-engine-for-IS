"use client";

import { memo } from "react";
import { GateAndIcon, GateOrIcon } from "@/components/brand-icons";
import { NodeShell } from "../node-shell";
import { useWorkflowGraphContext } from "../graph-context";
import type { WorkflowGateNodeData } from "@/types/domain";

function GateNodeBase({
  id,
  kind,
}: {
  id: string;
  kind: "AND" | "OR";
}) {
  const { deleteNode } = useWorkflowGraphContext();

  return (
    <NodeShell
      id={id}
      icon={kind === "AND" ? GateAndIcon : GateOrIcon}
      label={kind === "AND" ? "AND Gate" : "OR Gate"}
      accent="fuchsia"
      width={150}
      onDelete={deleteNode}
    >
      <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
        {kind === "AND"
          ? "Continues only when every incoming branch is satisfied."
          : "Continues when any incoming branch is satisfied."}
      </p>
    </NodeShell>
  );
}

export const GateAndNode = memo(function GateAndNode({
  id,
}: {
  id: string;
  data: WorkflowGateNodeData;
}) {
  return <GateNodeBase id={id} kind="AND" />;
});

export const GateOrNode = memo(function GateOrNode({
  id,
}: {
  id: string;
  data: WorkflowGateNodeData;
}) {
  return <GateNodeBase id={id} kind="OR" />;
});
