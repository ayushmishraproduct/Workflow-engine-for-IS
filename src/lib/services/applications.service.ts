import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ApplicationDTO, BulkImportResult } from "@/types/domain";
import type { BulkImportRowSchema } from "@/lib/validation/schemas";

const applicationWithRelations = Prisma.validator<Prisma.ApplicationDefaultArgs>()({
  include: {
    group: true,
    institute: true,
    location: true,
    educationType: true,
    currentStage: true,
    assignedPromptBlock: true,
    callLogs: {
      orderBy: { createdAt: "desc" },
      take: 1,
    },
  },
});

type ApplicationWithRelations = Prisma.ApplicationGetPayload<
  typeof applicationWithRelations
>;

export function toApplicationDTO(record: ApplicationWithRelations): ApplicationDTO {
  const latest = record.callLogs[0];
  return {
    id: record.id,
    studentName: record.studentName,
    customerName: record.customerName,
    phone: record.phone,
    groupName: record.group?.name ?? null,
    instituteName: record.institute?.name ?? null,
    locationLabel: record.location ? `${record.location.city}, ${record.location.state}` : null,
    educationTypeName: record.educationType?.name ?? null,
    currentStageId: record.currentStageId,
    currentStageName: record.currentStage.name,
    leadType: record.leadType,
    applicationStatus: record.applicationStatus,
    source: record.source,
    assignedPromptBlockId: record.assignedPromptBlockId,
    assignedPromptBlockName: record.assignedPromptBlock?.name ?? null,
    pendingAmount: record.pendingAmount,
    dueDate: record.dueDate ? record.dueDate.toISOString() : null,
    createdAt: record.createdAt.toISOString(),
    latestCall: latest
      ? {
          id: latest.id,
          status: latest.status,
          attemptNumber: latest.attemptNumber,
          createdAt: latest.createdAt.toISOString(),
        }
      : null,
  };
}

/** Every lead available for the Manual 1-by-1 Preview Dialing Grid. */
export async function listApplications(): Promise<ApplicationDTO[]> {
  const records = await prisma.application.findMany({
    ...applicationWithRelations,
    orderBy: { createdAt: "desc" },
  });
  return records.map(toApplicationDTO);
}

/**
 * Module 5: Bulk Upload Leads.
 *
 * Imports ad-hoc leads parsed from a CSV/XLSX calling list (Phone, Name,
 * Target Stage, Assigned Prompt Tag). These leads aren't necessarily
 * classified into the GILE hierarchy yet, so they're created with null
 * Group/Institute/Location/Education Type and flagged with
 * `source: BULK_UPLOAD`. Target Stage and Prompt Tag are resolved by
 * case-insensitive name match against existing records; unresolved values
 * fall back sensibly and are reported back as warnings rather than failing
 * the whole batch.
 */
export async function bulkImportLeads(
  rows: BulkImportRowSchema[]
): Promise<BulkImportResult> {
  const [stages, promptBlocks] = await Promise.all([
    prisma.applicationStage.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.promptBlock.findMany(),
  ]);

  if (stages.length === 0) {
    throw new Error(
      "No application stages exist yet; seed the database before importing leads."
    );
  }

  const fallbackStage = stages[0];
  const warnings: string[] = [];
  const created: ApplicationDTO[] = [];

  for (const [index, row] of rows.entries()) {
    const rowLabel = `Row ${index + 1} (${row.name})`;

    const matchedStage = stages.find(
      (stage) => stage.name.toLowerCase() === row.targetStage.toLowerCase()
    );
    if (!matchedStage) {
      warnings.push(
        `${rowLabel}: no stage matching "${row.targetStage}" — defaulted to "${fallbackStage.name}".`
      );
    }

    let promptBlockId: string | null = null;
    if (row.promptTag) {
      const matchedPrompt = promptBlocks.find(
        (block) => block.name.toLowerCase() === row.promptTag!.toLowerCase()
      );
      if (matchedPrompt) {
        promptBlockId = matchedPrompt.id;
      } else {
        warnings.push(
          `${rowLabel}: no prompt block matching "${row.promptTag}" — left unassigned.`
        );
      }
    }

    const record = await prisma.application.create({
      data: {
        studentName: row.name,
        customerName: row.name,
        phone: row.phone,
        currentStageId: (matchedStage ?? fallbackStage).id,
        leadType: "NEW_LEAD",
        applicationStatus: "INCOMPLETE",
        source: "BULK_UPLOAD",
        assignedPromptBlockId: promptBlockId,
      },
      ...applicationWithRelations,
    });
    created.push(toApplicationDTO(record));
  }

  return { created, warnings };
}
