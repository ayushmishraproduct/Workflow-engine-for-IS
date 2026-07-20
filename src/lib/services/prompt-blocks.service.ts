import type { PromptBlock } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { extractVariables } from "@/lib/validation/schemas";
import type { PromptBlockDTO } from "@/types/domain";

export class PromptBlockNameConflictError extends Error {
  constructor(name: string) {
    super(`A prompt block named "${name}" already exists.`);
    this.name = "PromptBlockNameConflictError";
  }
}

export class PromptBlockInUseError extends Error {
  constructor(name: string) {
    super(
      `Prompt block "${name}" is assigned to one or more workflow retry steps and cannot be deleted.`
    );
    this.name = "PromptBlockInUseError";
  }
}

export function toPromptBlockDTO(record: PromptBlock): PromptBlockDTO {
  return {
    id: record.id,
    name: record.name,
    textContent: record.textContent,
    variablesList: JSON.parse(record.variablesList) as string[],
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function listPromptBlocks(): Promise<PromptBlockDTO[]> {
  const records = await prisma.promptBlock.findMany({
    orderBy: { createdAt: "desc" },
  });
  return records.map(toPromptBlockDTO);
}

export async function getPromptBlockById(
  id: string
): Promise<PromptBlockDTO | null> {
  const record = await prisma.promptBlock.findUnique({ where: { id } });
  return record ? toPromptBlockDTO(record) : null;
}

async function assertNameIsAvailable(name: string, excludeId?: string) {
  const existing = await prisma.promptBlock.findUnique({ where: { name } });
  if (existing && existing.id !== excludeId) {
    throw new PromptBlockNameConflictError(name);
  }
}

export async function createPromptBlock(input: {
  name: string;
  textContent: string;
}): Promise<PromptBlockDTO> {
  await assertNameIsAvailable(input.name);
  const variablesList = extractVariables(input.textContent);
  const record = await prisma.promptBlock.create({
    data: {
      name: input.name,
      textContent: input.textContent,
      variablesList: JSON.stringify(variablesList),
    },
  });
  return toPromptBlockDTO(record);
}

export async function updatePromptBlock(
  id: string,
  input: { name: string; textContent: string }
): Promise<PromptBlockDTO> {
  await assertNameIsAvailable(input.name, id);
  const variablesList = extractVariables(input.textContent);
  const record = await prisma.promptBlock.update({
    where: { id },
    data: {
      name: input.name,
      textContent: input.textContent,
      variablesList: JSON.stringify(variablesList),
    },
  });
  return toPromptBlockDTO(record);
}

export async function deletePromptBlock(id: string): Promise<void> {
  // Bot Call nodes reference a prompt block by id inside their JSON `data`
  // blob, so we can't filter for usage at the database level -- scan the
  // (small) set of ACTION_CALL nodes in memory instead.
  const actionCallNodes = await prisma.workflowNode.findMany({
    where: { type: "ACTION_CALL" },
    select: { data: true },
  });
  const isReferenced = actionCallNodes.some((node) => {
    try {
      const parsed = JSON.parse(node.data) as { promptBlockId?: string };
      return parsed.promptBlockId === id;
    } catch {
      return false;
    }
  });
  if (isReferenced) {
    const block = await prisma.promptBlock.findUnique({ where: { id } });
    throw new PromptBlockInUseError(block?.name ?? id);
  }
  await prisma.promptBlock.delete({ where: { id } });
}
