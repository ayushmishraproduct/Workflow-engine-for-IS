import { NextRequest, NextResponse } from "next/server";
import {
  createWorkflowGraph,
  listWorkflowGraphs,
  WorkflowRuleNameConflictError,
} from "@/lib/services/workflow-graph.service";
import {
  flattenZodError,
  workflowGraphInputSchema,
} from "@/lib/validation/schemas";

export async function GET() {
  try {
    const workflows = await listWorkflowGraphs();
    return NextResponse.json({ success: true, data: workflows });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to load workflows." },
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
    const workflow = await createWorkflowGraph(parsed.data);
    return NextResponse.json(
      { success: true, data: workflow },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof WorkflowRuleNameConflictError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to create workflow." },
      { status: 500 }
    );
  }
}
