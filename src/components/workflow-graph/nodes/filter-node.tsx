"use client";

import { memo, useMemo } from "react";
import { FunnelDotsIcon } from "@/components/brand-icons";
import {
  NodeCheckbox,
  NodeField,
  NodeSelect,
  NodeShell,
} from "../node-shell";
import { useWorkflowGraphContext } from "../graph-context";
import type {
  ApplicationStatus,
  LeadType,
  WorkflowFilterNodeData,
} from "@/types/domain";

const LEAD_TYPES: LeadType[] = ["NEW_LEAD", "EXISTING_LEAD"];
const LEAD_TYPE_LABELS: Record<LeadType, string> = {
  NEW_LEAD: "New Lead",
  EXISTING_LEAD: "Existing Lead",
};

const APPLICATION_STATUSES = ["INCOMPLETE", "COMPLETE"] as const;
const APPLICATION_STATUS_LABELS: Record<
  (typeof APPLICATION_STATUSES)[number],
  string
> = {
  INCOMPLETE: "Incomplete",
  COMPLETE: "Complete",
};

export const FilterNode = memo(function FilterNode({
  id,
  data,
}: {
  id: string;
  data: WorkflowFilterNodeData;
}) {
  const { gileLookups, deleteNode, updateNodeData } =
    useWorkflowGraphContext();

  const institutes = useMemo(
    () =>
      data.groupId
        ? gileLookups.institutes.filter((i) => i.groupId === data.groupId)
        : gileLookups.institutes,
    [gileLookups.institutes, data.groupId]
  );
  const locations = useMemo(
    () =>
      data.instituteId
        ? gileLookups.locations.filter(
            (l) => l.instituteId === data.instituteId
          )
        : gileLookups.locations,
    [gileLookups.locations, data.instituteId]
  );

  function toggleLeadType(type: LeadType) {
    const set = new Set(data.leadTypes);
    if (set.has(type)) set.delete(type);
    else set.add(type);
    updateNodeData(id, { leadTypes: Array.from(set) });
  }

  function toggleStatus(status: ApplicationStatus) {
    const set = new Set(data.applicationStatuses);
    if (set.has(status)) set.delete(status);
    else set.add(status);
    updateNodeData(id, { applicationStatuses: Array.from(set) });
  }

  return (
    <NodeShell
      id={id}
      icon={FunnelDotsIcon}
      label="Audience Filter"
      accent="blue"
      hasInput={false}
      width={270}
      onDelete={deleteNode}
    >
      <div className="flex gap-2">
        <NodeField label="Group">
          <NodeSelect
            value={data.groupId ?? ""}
            onChange={(e) =>
              updateNodeData(id, {
                groupId: e.target.value || null,
                instituteId: null,
                locationId: null,
              })
            }
          >
            <option value="">Any</option>
            {gileLookups.groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </NodeSelect>
        </NodeField>
        <NodeField label="Institute">
          <NodeSelect
            value={data.instituteId ?? ""}
            onChange={(e) =>
              updateNodeData(id, {
                instituteId: e.target.value || null,
                locationId: null,
              })
            }
          >
            <option value="">Any</option>
            {institutes.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </NodeSelect>
        </NodeField>
      </div>

      <div className="flex gap-2">
        <NodeField label="Location">
          <NodeSelect
            value={data.locationId ?? ""}
            onChange={(e) =>
              updateNodeData(id, { locationId: e.target.value || null })
            }
          >
            <option value="">Any</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.city}
              </option>
            ))}
          </NodeSelect>
        </NodeField>
        <NodeField label="Ed. Type">
          <NodeSelect
            value={data.educationTypeId ?? ""}
            onChange={(e) =>
              updateNodeData(id, {
                educationTypeId: e.target.value || null,
              })
            }
          >
            <option value="">Any</option>
            {gileLookups.educationTypes.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </NodeSelect>
        </NodeField>
      </div>

      <NodeField label="Lead Type">
        <div className="flex flex-wrap gap-1">
          {LEAD_TYPES.map((type) => (
            <NodeCheckbox
              key={type}
              label={LEAD_TYPE_LABELS[type]}
              checked={data.leadTypes.includes(type)}
              onChange={() => toggleLeadType(type)}
            />
          ))}
        </div>
      </NodeField>

      <NodeField label="App Status">
        <div className="flex flex-wrap gap-1">
          {APPLICATION_STATUSES.map((status) => (
            <NodeCheckbox
              key={status}
              label={APPLICATION_STATUS_LABELS[status]}
              checked={data.applicationStatuses.includes(status)}
              onChange={() => toggleStatus(status)}
            />
          ))}
        </div>
      </NodeField>
    </NodeShell>
  );
});
