import type {
  ApplicationStatus,
  CallStatus,
  CustomerIntent,
  LeadSource,
  LeadType,
  WhatsAppTemplateCategory,
  WhatsAppTemplateStatus,
  WorkflowTiming,
} from "@prisma/client";

// Re-export enum/union types so client components never import @prisma/client
// directly (that package is Node-oriented and bloats / can crash the browser
// Turbopack graph when pulled into client modules).
export type {
  ApplicationStatus,
  CallStatus,
  CustomerIntent,
  LeadSource,
  LeadType,
  WhatsAppTemplateCategory,
  WhatsAppTemplateStatus,
  WorkflowTiming,
};

/**
 * Application-facing (API/UI) shapes for the Voice Bot Campaign
 * Orchestration System. These types describe the JSON contracts returned
 * by Server Actions and Route Handlers. They intentionally diverge from
 * the raw Prisma models where a column stores serialized JSON (SQLite has
 * no native JSON/array column type), unpacking those fields into proper
 * TypeScript structures for consumers.
 */

// ---------------------------------------------------------------------------
// Module 2: Prompt Blocks
// ---------------------------------------------------------------------------

/** The closed set of variables a prompt block is allowed to reference. */
export const SYSTEM_VARIABLES = [
  "customer_name",
  "student_name",
  "group_name",
  "institute_name",
  "current_stage",
  "pending_amount",
  "due_date",
] as const;

export type SystemVariable = (typeof SYSTEM_VARIABLES)[number];

export interface PromptBlockDTO {
  id: string;
  name: string;
  textContent: string;
  /** Variables referenced by textContent, extracted from `{{variable}}` tokens. */
  variablesList: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PromptBlockInput {
  name: string;
  textContent: string;
}

// ---------------------------------------------------------------------------
// WhatsApp Templates (Meta-registered, read-only reference list)
// ---------------------------------------------------------------------------

export interface WhatsAppTemplateDTO {
  id: string;
  metaTemplateId: string;
  name: string;
  category: WhatsAppTemplateCategory;
  language: string;
  status: WhatsAppTemplateStatus;
  bodyPreview: string;
}

// ---------------------------------------------------------------------------
// Module 1: GILE Targeting
// ---------------------------------------------------------------------------

export interface GroupDTO {
  id: string;
  name: string;
  code: string;
}

export interface InstituteDTO {
  id: string;
  groupId: string;
  name: string;
  code: string;
}

export interface LocationDTO {
  id: string;
  instituteId: string;
  state: string;
  city: string;
}

export interface EducationTypeDTO {
  id: string;
  name: string;
  code: string;
}

export interface ApplicationStageDTO {
  id: string;
  groupId: string | null;
  name: string;
  code: string;
  sortOrder: number;
}

export interface GileLookupsDTO {
  groups: GroupDTO[];
  institutes: InstituteDTO[];
  locations: LocationDTO[];
  educationTypes: EducationTypeDTO[];
  stages: ApplicationStageDTO[];
}

/**
 * The GILE + operational filter set a Filter node can be scoped to.
 * GILE dimensions are single-value (a filter targets one node of the
 * Group -> Institute -> Location hierarchy, or one Education Type);
 * `null` means wildcard/"applies to all" at that level. Operational
 * filters are multi-select checkbox sets; an empty array means wildcard.
 */
export interface WorkflowFilters {
  groupId: string | null;
  instituteId: string | null;
  locationId: string | null;
  educationTypeId: string | null;
  leadTypes: LeadType[];
  applicationStatuses: ApplicationStatus[];
}

// ---------------------------------------------------------------------------
// Module 3: Workflow Rules as a node graph
//
// A workflow is a directed graph of typed nodes connected by edges, edited
// visually on a canvas. Nodes can fan-in/fan-out freely, so a workflow can
// express both parallel conditions (two Filter nodes both feeding a Gate)
// and sequential steps (Delay -> Call -> Delay -> Call) in the same graph.
// ---------------------------------------------------------------------------

export type WorkflowNodeType =
  | "TRIGGER"
  | "FILTER"
  | "DELAY"
  | "ACTION_CALL"
  | "ACTION_WHATSAPP"
  | "ACTION_SMS"
  | "ACTION_EMAIL"
  | "ACTION_ASSIGN_AGENT"
  | "GATE_AND"
  | "GATE_OR";

export interface WorkflowStageModeDelays {
  beforeMinutes: number;
  afterMinutes: number;
  inactivityMinutes: number;
}

export interface WorkflowTriggerNodeData {
  stageId: string | null;
  timing: WorkflowTiming;
  delayMinutes: number;
  /** Marks funnel stage gates in the standard loan workflow. */
  isStageGate?: boolean;
  /** @deprecated Legacy shape — use timing + delayMinutes instead. */
  modeDelays?: WorkflowStageModeDelays;
}

export type WorkflowFilterNodeData = WorkflowFilters;

export interface WorkflowDelayNodeData {
  minutes: number;
}

export interface WorkflowActionCallNodeData {
  promptBlockId: string | null;
}

export interface WorkflowActionWhatsAppNodeData {
  templateId: string | null;
}

export interface WorkflowActionSmsNodeData {
  /** Message body; supports `{{variable}}` tokens from SYSTEM_VARIABLES. */
  body: string;
}

export interface WorkflowActionEmailNodeData {
  subject: string;
  /** HTML/plain body; supports `{{variable}}` tokens from SYSTEM_VARIABLES. */
  body: string;
}

/** Assign-to-agent action has no designer knobs — it just invokes the API. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface WorkflowActionAssignAgentNodeData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface WorkflowGateNodeData {}

export type WorkflowNodeDataByType = {
  TRIGGER: WorkflowTriggerNodeData;
  FILTER: WorkflowFilterNodeData;
  DELAY: WorkflowDelayNodeData;
  ACTION_CALL: WorkflowActionCallNodeData;
  ACTION_WHATSAPP: WorkflowActionWhatsAppNodeData;
  ACTION_SMS: WorkflowActionSmsNodeData;
  ACTION_EMAIL: WorkflowActionEmailNodeData;
  ACTION_ASSIGN_AGENT: WorkflowActionAssignAgentNodeData;
  GATE_AND: WorkflowGateNodeData;
  GATE_OR: WorkflowGateNodeData;
};

export interface AssignToAgentResult {
  applicationId: string;
  agentId: string;
  agentName: string;
  source: "external" | "local";
}

export interface WorkflowNodePosition {
  x: number;
  y: number;
}

export interface WorkflowNodeDTO<
  T extends WorkflowNodeType = WorkflowNodeType,
> {
  id: string;
  type: T;
  position: WorkflowNodePosition;
  data: WorkflowNodeDataByType[T];
}

export interface WorkflowEdgeDTO {
  id: string;
  source: string;
  target: string;
}

export interface WorkflowGraphDTO {
  id: string;
  name: string;
  isActive: boolean;
  /**
   * When true, a matching filtered workflow skips catch-all / standard
   * (unfiltered) workflows for that lead. Ignored for catch-all workflows.
   */
  suppressCatchAll: boolean;
  nodes: WorkflowNodeDTO[];
  edges: WorkflowEdgeDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowGraphInput {
  name: string;
  isActive?: boolean;
  suppressCatchAll?: boolean;
  nodes: Array<{
    id: string;
    type: WorkflowNodeType;
    position: WorkflowNodePosition;
    data: unknown;
  }>;
  edges: Array<{ id: string; source: string; target: string }>;
}

// ---------------------------------------------------------------------------
// Data Architecture: Call Logs & Payload Data
// ---------------------------------------------------------------------------

export interface BotCallLogDTO {
  id: string;
  applicationId: string;
  workflowId: string | null;
  promptBlockId: string | null;
  attemptNumber: number;
  status: CallStatus;
  scheduledAt: string | null;
  initiatedAt: string | null;
  endedAt: string | null;
  durationSeconds: number | null;
}

export interface BotCallPayloadDataDTO {
  id: string;
  callId: string;
  customerIntent: CustomerIntent;
  callbackTimestamp: string | null;
  rawTranscript: string;
  variablesCaptured: Record<string, string>;
  aiConfidenceScore: number | null;
}

// ---------------------------------------------------------------------------
// Module 5: Lead List Execution (Bulk Upload & 1-by-1 Manual Dialing)
// ---------------------------------------------------------------------------

/** A lead/application as shown in the Manual 1-by-1 Preview Dialing Grid. */
export interface ApplicationDTO {
  id: string;
  studentName: string;
  customerName: string;
  phone: string;
  groupName: string | null;
  instituteName: string | null;
  locationLabel: string | null;
  educationTypeName: string | null;
  currentStageId: string;
  currentStageName: string;
  leadType: LeadType;
  applicationStatus: ApplicationStatus;
  source: LeadSource;
  assignedPromptBlockId: string | null;
  assignedPromptBlockName: string | null;
  pendingAmount: number | null;
  dueDate: string | null;
  createdAt: string;
  /** Most recent call attempt for this lead, if any have been made. */
  latestCall: {
    id: string;
    status: CallStatus;
    attemptNumber: number;
    createdAt: string;
  } | null;
}

/** One parsed row from a bulk-uploaded CSV/XLSX calling list. */
export interface BulkImportRowInput {
  phone: string;
  name: string;
  targetStage: string;
  promptTag?: string;
}

export interface BulkImportResult {
  created: ApplicationDTO[];
  /** Non-fatal issues, e.g. a target stage or prompt tag name that didn't match. */
  warnings: string[];
}

export interface TriggerCallResult {
  callLog: BotCallLogDTO;
  payload: BotCallPayloadDataDTO;
}

// ---------------------------------------------------------------------------
// Reporting & Analytics
// ---------------------------------------------------------------------------

export interface AnalyticsMetricsDTO {
  totalCallsDialed: number;
  /** % of dialed calls where the bot successfully connected with the lead. */
  connectedRate: number;
  /** % of dialed calls where the line was reached at all (not a technical failure). */
  answerRate: number;
  /** % of connected calls that dropped almost immediately (very short duration). */
  callDropRate: number;
}

export interface WorkflowAttemptBreakdownDTO {
  attemptNumber: number;
  promptBlockName: string | null;
  totalCalls: number;
  connectedCalls: number;
  connectRate: number;
  positiveIntentCalls: number;
}

export interface WorkflowPerformanceDTO {
  workflowId: string;
  workflowName: string;
  isActive: boolean;
  totalCalls: number;
  connectedCalls: number;
  connectRate: number;
  attempts: WorkflowAttemptBreakdownDTO[];
}

export interface CallExportRowDTO {
  callId: string;
  applicationId: string;
  studentName: string;
  phone: string;
  workflowName: string | null;
  attemptNumber: number;
  status: CallStatus;
  customerIntent: CustomerIntent | null;
  transcript: string;
  durationSeconds: number | null;
  scheduledAt: string | null;
  initiatedAt: string | null;
}

// ---------------------------------------------------------------------------
// Shared Server Action / API result envelope
// ---------------------------------------------------------------------------

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };
