"use server";

import { revalidatePath } from "next/cache";
import {
  createPromptBlock,
  deletePromptBlock,
  getPromptBlockById,
  listPromptBlocks,
  PromptBlockInUseError,
  PromptBlockNameConflictError,
  updatePromptBlock,
} from "@/lib/services/prompt-blocks.service";
import {
  flattenZodError,
  promptBlockInputSchema,
} from "@/lib/validation/schemas";
import type { ActionResult, PromptBlockDTO } from "@/types/domain";

const PROMPT_BLOCKS_PATH = "/prompts";

export async function fetchPromptBlocksAction(): Promise<
  ActionResult<PromptBlockDTO[]>
> {
  try {
    const data = await listPromptBlocks();
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to load prompt blocks." };
  }
}

export async function fetchPromptBlockAction(
  id: string
): Promise<ActionResult<PromptBlockDTO>> {
  try {
    const data = await getPromptBlockById(id);
    if (!data) {
      return { success: false, error: `Prompt block "${id}" was not found.` };
    }
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to load prompt block." };
  }
}

export async function savePromptBlockAction(
  rawInput: unknown
): Promise<ActionResult<PromptBlockDTO>> {
  const parsed = promptBlockInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: "Validation failed.",
      fieldErrors: flattenZodError(parsed.error),
    };
  }

  try {
    const data = await createPromptBlock(parsed.data);
    revalidatePath(PROMPT_BLOCKS_PATH);
    return { success: true, data };
  } catch (err) {
    if (err instanceof PromptBlockNameConflictError) {
      return {
        success: false,
        error: err.message,
        fieldErrors: { name: [err.message] },
      };
    }
    return { success: false, error: "Failed to save prompt block." };
  }
}

export async function updatePromptBlockAction(
  id: string,
  rawInput: unknown
): Promise<ActionResult<PromptBlockDTO>> {
  const parsed = promptBlockInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: "Validation failed.",
      fieldErrors: flattenZodError(parsed.error),
    };
  }

  try {
    const data = await updatePromptBlock(id, parsed.data);
    revalidatePath(PROMPT_BLOCKS_PATH);
    return { success: true, data };
  } catch (err) {
    if (err instanceof PromptBlockNameConflictError) {
      return {
        success: false,
        error: err.message,
        fieldErrors: { name: [err.message] },
      };
    }
    return { success: false, error: "Failed to update prompt block." };
  }
}

export async function deletePromptBlockAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  try {
    await deletePromptBlock(id);
    revalidatePath(PROMPT_BLOCKS_PATH);
    return { success: true, data: { id } };
  } catch (err) {
    if (err instanceof PromptBlockInUseError) {
      return { success: false, error: err.message };
    }
    return { success: false, error: "Failed to delete prompt block." };
  }
}
