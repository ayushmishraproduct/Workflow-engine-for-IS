import { NextRequest, NextResponse } from "next/server";
import {
  createPromptBlock,
  listPromptBlocks,
  PromptBlockNameConflictError,
} from "@/lib/services/prompt-blocks.service";
import {
  flattenZodError,
  promptBlockInputSchema,
} from "@/lib/validation/schemas";

export async function GET() {
  try {
    const promptBlocks = await listPromptBlocks();
    return NextResponse.json({ success: true, data: promptBlocks });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to load prompt blocks." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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
    const promptBlock = await createPromptBlock(parsed.data);
    return NextResponse.json(
      { success: true, data: promptBlock },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof PromptBlockNameConflictError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to create prompt block." },
      { status: 500 }
    );
  }
}
