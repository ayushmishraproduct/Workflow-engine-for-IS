import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ApplicationNotFoundError,
  AssignAgentApiError,
  autoAssignToAgent,
} from "@/lib/services/assign-agent.service";
import { flattenZodError } from "@/lib/validation/schemas";

const assignToAgentRequestSchema = z.object({
  applicationId: z.string().trim().min(1, "applicationId is required."),
});

/**
 * Auto-assign an application to a human agent.
 *
 * Used by the workflow "Assign to Agent" action block (and available for
 * manual/ops callers). Forwards to AUTO_ASSIGN_AGENT_API_URL when set.
 */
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

  const parsed = assignToAgentRequestSchema.safeParse(body);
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
    const result = await autoAssignToAgent(parsed.data.applicationId);
    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    if (err instanceof ApplicationNotFoundError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 404 }
      );
    }
    if (err instanceof AssignAgentApiError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to assign application to an agent." },
      { status: 500 }
    );
  }
}
