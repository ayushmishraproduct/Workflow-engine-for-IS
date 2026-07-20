"use server";

import { revalidatePath } from "next/cache";
import {
  bulkImportLeads,
  listApplications,
} from "@/lib/services/applications.service";
import {
  ApplicationNotFoundError,
  triggerManualCall,
} from "@/lib/services/call-logs.service";
import { bulkImportRequestSchema, flattenZodError } from "@/lib/validation/schemas";
import type {
  ActionResult,
  ApplicationDTO,
  BulkImportResult,
  TriggerCallResult,
} from "@/types/domain";

const CAMPAIGNS_PATH = "/campaigns";

export async function fetchApplicationsAction(): Promise<
  ActionResult<ApplicationDTO[]>
> {
  try {
    const data = await listApplications();
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to load leads." };
  }
}

export async function bulkImportLeadsAction(
  rawRows: unknown
): Promise<ActionResult<BulkImportResult>> {
  const parsed = bulkImportRequestSchema.safeParse(rawRows);
  if (!parsed.success) {
    return {
      success: false,
      error: "Validation failed.",
      fieldErrors: flattenZodError(parsed.error),
    };
  }

  try {
    const data = await bulkImportLeads(parsed.data);
    revalidatePath(CAMPAIGNS_PATH);
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to import leads." };
  }
}

export async function triggerManualCallAction(
  applicationId: string
): Promise<ActionResult<TriggerCallResult>> {
  try {
    const data = await triggerManualCall(applicationId);
    revalidatePath(CAMPAIGNS_PATH);
    return { success: true, data };
  } catch (err) {
    if (err instanceof ApplicationNotFoundError) {
      return { success: false, error: err.message };
    }
    return { success: false, error: "Failed to trigger the bot call." };
  }
}
