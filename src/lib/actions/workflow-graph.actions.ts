"use server";

import { revalidatePath } from "next/cache";
import {
  createWorkflowGraph,
  deleteWorkflowGraph,
  getWorkflowGraphById,
  listWorkflowGraphs,
  updateWorkflowGraph,
  WorkflowRuleNameConflictError,
} from "@/lib/services/workflow-graph.service";
import { getGileLookups } from "@/lib/services/gile.service";
import { getWhatsAppTemplates } from "@/lib/services/whatsapp-templates.service";
import {
  flattenZodError,
  workflowGraphInputSchema,
} from "@/lib/validation/schemas";
import type {
  ActionResult,
  GileLookupsDTO,
  WhatsAppTemplateDTO,
  WorkflowGraphDTO,
} from "@/types/domain";

const WORKFLOWS_PATH = "/workflows";

export async function fetchWorkflowGraphsAction(): Promise<
  ActionResult<WorkflowGraphDTO[]>
> {
  try {
    const data = await listWorkflowGraphs();
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to load workflows." };
  }
}

export async function fetchWorkflowGraphAction(
  id: string
): Promise<ActionResult<WorkflowGraphDTO>> {
  try {
    const data = await getWorkflowGraphById(id);
    if (!data) {
      return { success: false, error: `Workflow "${id}" was not found.` };
    }
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to load workflow." };
  }
}

/** Feeds the GILE + stage dropdowns on the Trigger/Filter node editors. */
export async function fetchGileLookupsAction(): Promise<
  ActionResult<GileLookupsDTO>
> {
  try {
    const data = await getGileLookups();
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to load GILE lookup data." };
  }
}

/** Feeds the template dropdown on the WhatsApp Message node editor. */
export async function fetchWhatsAppTemplatesAction(): Promise<
  ActionResult<WhatsAppTemplateDTO[]>
> {
  try {
    const data = await getWhatsAppTemplates();
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to load WhatsApp templates." };
  }
}

export async function saveWorkflowGraphAction(
  rawInput: unknown
): Promise<ActionResult<WorkflowGraphDTO>> {
  const parsed = workflowGraphInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: "Validation failed.",
      fieldErrors: flattenZodError(parsed.error),
    };
  }

  try {
    const data = await createWorkflowGraph(parsed.data);
    revalidatePath(WORKFLOWS_PATH);
    return { success: true, data };
  } catch (err) {
    if (err instanceof WorkflowRuleNameConflictError) {
      return {
        success: false,
        error: err.message,
        fieldErrors: { name: [err.message] },
      };
    }
    return { success: false, error: "Failed to save workflow." };
  }
}

export async function updateWorkflowGraphAction(
  id: string,
  rawInput: unknown
): Promise<ActionResult<WorkflowGraphDTO>> {
  const parsed = workflowGraphInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: "Validation failed.",
      fieldErrors: flattenZodError(parsed.error),
    };
  }

  try {
    const data = await updateWorkflowGraph(id, parsed.data);
    revalidatePath(WORKFLOWS_PATH);
    return { success: true, data };
  } catch (err) {
    if (err instanceof WorkflowRuleNameConflictError) {
      return {
        success: false,
        error: err.message,
        fieldErrors: { name: [err.message] },
      };
    }
    return { success: false, error: "Failed to update workflow." };
  }
}

export async function deleteWorkflowGraphAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  try {
    await deleteWorkflowGraph(id);
    revalidatePath(WORKFLOWS_PATH);
    return { success: true, data: { id } };
  } catch {
    return { success: false, error: "Failed to delete workflow." };
  }
}
