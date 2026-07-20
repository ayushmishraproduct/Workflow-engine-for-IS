import type { ComponentType, SVGProps } from "react";
import {
  AgentHandoffIcon,
  ChatCheckIcon,
  FunnelDotsIcon,
  GateAndIcon,
  GateOrIcon,
  HourglassIcon,
  MailEnvelopeIcon,
  MilestoneFlagIcon,
  SmsBubbleIcon,
  VoiceWaveIcon,
} from "@/components/brand-icons";
import { TriggerNode } from "./nodes/trigger-node";
import { FilterNode } from "./nodes/filter-node";
import { DelayNode } from "./nodes/delay-node";
import { ActionCallNode } from "./nodes/action-call-node";
import { WhatsAppNode } from "./nodes/whatsapp-node";
import { SmsNode } from "./nodes/sms-node";
import { EmailNode } from "./nodes/email-node";
import { AssignAgentNode } from "./nodes/assign-agent-node";
import { GateAndNode, GateOrNode } from "./nodes/gate-node";
import type { WorkflowNodeType } from "@/types/domain";

/**
 * React Flow's `nodeTypes` map, keyed by our `WorkflowNodeType` so a node's
 * DB-persisted `type` string doubles as its React Flow renderer key.
 */
export const nodeTypes = {
  TRIGGER: TriggerNode,
  FILTER: FilterNode,
  DELAY: DelayNode,
  ACTION_CALL: ActionCallNode,
  ACTION_WHATSAPP: WhatsAppNode,
  ACTION_SMS: SmsNode,
  ACTION_EMAIL: EmailNode,
  ACTION_ASSIGN_AGENT: AssignAgentNode,
  GATE_AND: GateAndNode,
  GATE_OR: GateOrNode,
};

export interface NodePaletteEntry {
  type: WorkflowNodeType;
  label: string;
  description: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  defaultData: () => unknown;
}

/** Drives the "Add Node" toolbar on the canvas. */
export const NODE_PALETTE: NodePaletteEntry[] = [
  {
    type: "FILTER",
    label: "Filter",
    description: "Scope by GILE + lead/status",
    icon: FunnelDotsIcon,
    defaultData: () => ({
      groupId: null,
      instituteId: null,
      locationId: null,
      educationTypeId: null,
      leadTypes: [],
      applicationStatuses: [],
    }),
  },
  {
    type: "TRIGGER",
    label: "Trigger",
    description: "Fire on a stage transition",
    icon: MilestoneFlagIcon,
    defaultData: () => ({ stageId: null, timing: "after", delayMinutes: 0 }),
  },
  {
    type: "GATE_AND",
    label: "AND Gate",
    description: "Require every incoming branch",
    icon: GateAndIcon,
    defaultData: () => ({}),
  },
  {
    type: "GATE_OR",
    label: "OR Gate",
    description: "Require any incoming branch",
    icon: GateOrIcon,
    defaultData: () => ({}),
  },
  {
    type: "DELAY",
    label: "Delay",
    description: "Wait N minutes before continuing",
    icon: HourglassIcon,
    defaultData: () => ({ minutes: 15 }),
  },
  {
    type: "ACTION_CALL",
    label: "Voice Call",
    description: "Place a call with a prompt tag",
    icon: VoiceWaveIcon,
    defaultData: () => ({ promptBlockId: null }),
  },
  {
    type: "ACTION_WHATSAPP",
    label: "WhatsApp",
    description: "Send a Meta-approved template message",
    icon: ChatCheckIcon,
    defaultData: () => ({ templateId: null }),
  },
  {
    type: "ACTION_SMS",
    label: "SMS",
    description: "Send an SMS with optional variables",
    icon: SmsBubbleIcon,
    defaultData: () => ({ body: "" }),
  },
  {
    type: "ACTION_EMAIL",
    label: "Email",
    description: "Send an email (subject + body)",
    icon: MailEnvelopeIcon,
    defaultData: () => ({ subject: "", body: "" }),
  },
  {
    type: "ACTION_ASSIGN_AGENT",
    label: "Assign to Agent",
    description: "Auto-assign the lead to a human agent",
    icon: AgentHandoffIcon,
    defaultData: () => ({}),
  },
];
