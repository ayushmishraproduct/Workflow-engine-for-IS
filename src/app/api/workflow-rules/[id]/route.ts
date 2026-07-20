import { NextRequest, NextResponse } from "next/server";
import {
  deleteWorkflowGraph,
  getWorkflowGraphById,
  updateWorkflowGraph,
  WorkflowRuleNameConflictError,
} from "@/lib/services/workflow-graph.service";
import {
  flattenZodError,
  workflowGraphInputSchema,
} from "@/lib/validation/schemas";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const workflow = await getWorkflowGraphById(id);
  if (!workflow) {
    return NextResponse.json(
      { success: false, error: `Workflow "${id}" was not found.` },
      { status: 404 }
    );
  }
  return NextResponse.json({ success: true, data: workflow });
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

  const parsed = workflowGraphInputSchema.safeParse(body);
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
    const workflow = await updateWorkflowGraph(id, parsed.data);
    return NextResponse.json({ success: true, data: workflow });
  } catch (err) {
    if (err instanceof WorkflowRuleNameConflictError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to update workflow." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  try {
    await deleteWorkflowGraph(id);
    return NextResponse.json({ success: true, data: { id } });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to delete workflow." },
      { status: 500 }
    );
  }
}
