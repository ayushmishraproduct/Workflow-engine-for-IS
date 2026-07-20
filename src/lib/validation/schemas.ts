import { z } from "zod";
import { SYSTEM_VARIABLES } from "@/types/domain";

/**
 * Extracts every `{{variable_name}}` token from a prompt block's text
 * content. Whitespace inside the braces (e.g. `{{ student_name }}`) is
 * tolerated. Returns the de-duplicated, ordered list of variable names.
 */
export function extractVariables(textContent: string): string[] {
  const matches = textContent.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g);
  const found: string[] = [];
  for (const match of matches) {
    const name = match[1];
    if (!found.includes(name)) {
      found.push(name);
    }
  }
  return found;
}

/**
 * Module 2 gap-filled requirement: parse the prompt text on save and reject
 * it (highlighting the offending token) if it references a variable outside
 * the system-approved allow-list.
 */
function refineApprovedVariables(textContent: string, ctx: z.RefinementCtx) {
  const usedVariables = extractVariables(textContent);
  const unapproved = usedVariables.filter(
    (variable) => !(SYSTEM_VARIABLES as readonly string[]).includes(variable)
  );
  if (unapproved.length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["textContent"],
      message: `Unapproved variable(s) found: ${unapproved
        .map((v) => `{{${v}}}`)
        .join(", ")}. Allowed variables are: ${SYSTEM_VARIABLES.join(", ")}.`,
    });
  }
}

export const promptBlockInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Block name is required.")
      .max(120, "Block name must be 120 characters or fewer.")
      .regex(
        /^[a-zA-Z0-9_ -]+$/,
        "Block name may only contain letters, numbers, spaces, hyphens, and underscores."
      ),
    textContent: z
      .string()
      .trim()
      .min(1, "Prompt text is required.")
      .max(4000, "Prompt text must be 4000 characters or fewer."),
  })
  .superRefine((data, ctx) => refineApprovedVariables(data.textContent, ctx));

export type PromptBlockInputSchema = z.infer<typeof promptBlockInputSchema>;

// ---------------------------------------------------------------------------
// Workflow Rule validation
// ---------------------------------------------------------------------------

export const workflowTimingSchema = z.enum(["before", "after", "inactivity"]);
export const leadTypeSchema = z.enum(["NEW_LEAD", "EXISTING_LEAD"]);
export const applicationStatusSchema = z.enum([
  "INCOMPLETE",
  "COMPLETE",
  "RETENTION",
]);

export const workflowFiltersSchema = z.object({
  groupId: z.string().min(1).nullable().optional().default(null),
  instituteId: z.string().min(1).nullable().optional().default(null),
  locationId: z.string().min(1).nullable().optional().default(null),
  educationTypeId: z.string().min(1).nullable().optional().default(null),
  leadTypes: z.array(leadTypeSchema).optional().default([]),
  applicationStatuses: z.array(applicationStatusSchema).optional().default([]),
});

// ---------------------------------------------------------------------------
// Workflow graph validation: a node's `data` shape is discriminated by its
// `type`. Position is free-form canvas coordinates (no bounds).
// ---------------------------------------------------------------------------

const workflowNodePositionSchema = z.object({
  x: z.number(),
  y: z.number(),
});

const modeDelaysSchema = z.object({
  beforeMinutes: z.number().int().min(0).default(30),
  afterMinutes: z.number().int().min(0).default(0),
  inactivityMinutes: z.number().int().min(0).default(1440),
});

const triggerNodeDataSchema = z.object({
  stageId: z.string().min(1).nullable().default(null),
  timing: workflowTimingSchema.default("after"),
  delayMinutes: z.number().int().min(0).default(0),
  isStageGate: z.boolean().optional(),
  modeDelays: modeDelaysSchema.optional(),
});

const delayNodeDataSchema = z.object({
  minutes: z.number().int().min(0).default(0),
});

const actionCallNodeDataSchema = z.object({
  promptBlockId: z.string().min(1).nullable().default(null),
});

const actionWhatsAppNodeDataSchema = z.object({
  templateId: z.string().min(1).nullable().default(null),
});

const actionSmsNodeDataSchema = z.object({
  body: z
    .string()
    .max(1000, "SMS body must be 1000 characters or fewer.")
    .default(""),
});

const actionEmailNodeDataSchema = z.object({
  subject: z
    .string()
    .max(200, "Email subject must be 200 characters or fewer.")
    .default(""),
  body: z
    .string()
    .max(8000, "Email body must be 8000 characters or fewer.")
    .default(""),
});

const actionAssignAgentNodeDataSchema = z.object({}).strict();

const gateNodeDataSchema = z.object({}).strict();

const workflowNodeSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().min(1),
    type: z.literal("TRIGGER"),
    position: workflowNodePositionSchema,
    data: triggerNodeDataSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("FILTER"),
    position: workflowNodePositionSchema,
    data: workflowFiltersSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("DELAY"),
    position: workflowNodePositionSchema,
    data: delayNodeDataSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("ACTION_CALL"),
    position: workflowNodePositionSchema,
    data: actionCallNodeDataSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("ACTION_WHATSAPP"),
    position: workflowNodePositionSchema,
    data: actionWhatsAppNodeDataSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("ACTION_SMS"),
    position: workflowNodePositionSchema,
    data: actionSmsNodeDataSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("ACTION_EMAIL"),
    position: workflowNodePositionSchema,
    data: actionEmailNodeDataSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("ACTION_ASSIGN_AGENT"),
    position: workflowNodePositionSchema,
    data: actionAssignAgentNodeDataSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("GATE_AND"),
    position: workflowNodePositionSchema,
    data: gateNodeDataSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("GATE_OR"),
    position: workflowNodePositionSchema,
    data: gateNodeDataSchema,
  }),
]);

const workflowEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
});

export const workflowGraphInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Workflow name is required.")
      .max(160, "Workflow name must be 160 characters or fewer."),
    isActive: z.boolean().optional().default(true),
    suppressCatchAll: z.boolean().optional().default(true),
    nodes: z.array(workflowNodeSchema),
    edges: z.array(workflowEdgeSchema),
  })
  .superRefine((data, ctx) => {
    const nodeIds = new Set(data.nodes.map((node) => node.id));
    if (nodeIds.size !== data.nodes.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["nodes"],
        message: "Node ids must be unique within a workflow.",
      });
    }
    data.edges.forEach((edge, index) => {
      if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["edges", index],
          message: "An edge references a node that doesn't exist.",
        });
      }
    });
  });

export type WorkflowGraphInputSchema = z.infer<typeof workflowGraphInputSchema>;

// ---------------------------------------------------------------------------
// Module 5: Bulk Upload validation
// ---------------------------------------------------------------------------

export const bulkImportRowSchema = z.object({
  phone: z.string().trim().min(3, "Phone is required."),
  name: z.string().trim().min(1, "Name is required."),
  targetStage: z.string().trim().min(1, "Target Stage is required."),
  promptTag: z.string().trim().optional(),
});

export const bulkImportRequestSchema = z
  .array(bulkImportRowSchema)
  .min(1, "Upload at least one lead row.")
  .max(500, "A single bulk upload is limited to 500 rows.");

export type BulkImportRowSchema = z.infer<typeof bulkImportRowSchema>;

/** Flattens zod issues into a `{ field: message[] }` map for form UIs. */
export function flattenZodError(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_root";
    if (!fieldErrors[key]) fieldErrors[key] = [];
    fieldErrors[key].push(issue.message);
  }
  return fieldErrors;
}
