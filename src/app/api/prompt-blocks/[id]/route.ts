import { NextRequest, NextResponse } from "next/server";
import {
  deletePromptBlock,
  getPromptBlockById,
  PromptBlockInUseError,
  PromptBlockNameConflictError,
  updatePromptBlock,
} from "@/lib/services/prompt-blocks.service";
import {
  flattenZodError,
  promptBlockInputSchema,
} from "@/lib/validation/schemas";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const promptBlock = await getPromptBlockById(id);
  if (!promptBlock) {
    return NextResponse.json(
      { success: false, error: `Prompt block "${id}" was not found.` },
      { status: 404 }
    );
  }
  return NextResponse.json({ success: true, data: promptBlock });
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = promptBlockInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Validation failed.",
        fieldErrors: flattenZodError(parsed.error),
      },
      { status: 422 }
    );
  }

  try {
    const promptBlock = await updatePromptBlock(id, parsed.data);
    return NextResponse.json({ success: true, data: promptBlock });
  } catch (err) {
    if (err instanceof PromptBlockNameConflictError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to update prompt block." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  try {
    await deletePromptBlock(id);
    return NextResponse.json({ success: true, data: { id } });
  } catch (err) {
    if (err instanceof PromptBlockInUseError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to delete prompt block." },
      { status: 500 }
    );
  }
}
