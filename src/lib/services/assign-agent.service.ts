import { prisma } from "@/lib/prisma";
import type { AssignToAgentResult } from "@/types/domain";

export class ApplicationNotFoundError extends Error {
  constructor(id: string) {
    super(`Application "${id}" was not found.`);
    this.name = "ApplicationNotFoundError";
  }
}

export class AssignAgentApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AssignAgentApiError";
  }
}

/** Demo pool used when AUTO_ASSIGN_AGENT_API_URL is not configured. */
const LOCAL_AGENTS = [
  { id: "agent-counsellor-a", name: "Counsellor A" },
  { id: "agent-counsellor-b", name: "Counsellor B" },
  { id: "agent-counsellor-c", name: "Counsellor C" },
] as const;

/**
 * Auto-assigns an application to a human agent.
 *
 * When `AUTO_ASSIGN_AGENT_API_URL` is set, forwards the lead payload to that
 * endpoint and expects `{ agentId, agentName }` (or nested under `data`).
 * Otherwise picks from a local round-robin-style demo pool.
 */
export async function autoAssignToAgent(
  applicationId: string
): Promise<AssignToAgentResult> {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      currentStage: true,
      group: true,
      institute: true,
    },
  });
  if (!application) {
    throw new ApplicationNotFoundError(applicationId);
  }

  const externalUrl = process.env.AUTO_ASSIGN_AGENT_API_URL?.trim();
  if (externalUrl) {
    return assignViaExternalApi(application, externalUrl);
  }

  const agent =
    LOCAL_AGENTS[
      Math.abs(hashString(applicationId)) % LOCAL_AGENTS.length
    ]!;

  return {
    applicationId: application.id,
    agentId: agent.id,
    agentName: agent.name,
    source: "local",
  };
}

async function assignViaExternalApi(
  application: {
    id: string;
    phone: string;
    studentName: string;
    customerName: string;
    currentStage: { code: string; name: string };
    group: { code: string; name: string } | null;
    institute: { code: string; name: string } | null;
  },
  url: string
): Promise<AssignToAgentResult> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.AUTO_ASSIGN_AGENT_API_KEY
          ? { Authorization: `Bearer ${process.env.AUTO_ASSIGN_AGENT_API_KEY}` }
          : {}),
      },
      body: JSON.stringify({
        applicationId: application.id,
        phone: application.phone,
        studentName: application.studentName,
        customerName: application.customerName,
        stageCode: application.currentStage.code,
        stageName: application.currentStage.name,
        groupCode: application.group?.code ?? null,
        instituteCode: application.institute?.code ?? null,
      }),
    });
  } catch (err) {
    throw new AssignAgentApiError(
      err instanceof Error
        ? `Auto-assign API request failed: ${err.message}`
        : "Auto-assign API request failed."
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new AssignAgentApiError(
      `Auto-assign API returned ${response.status}${
        detail ? `: ${detail.slice(0, 200)}` : "."
      }`
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new AssignAgentApiError("Auto-assign API returned invalid JSON.");
  }

  const parsed = extractAgentAssignment(body);
  if (!parsed) {
    throw new AssignAgentApiError(
      "Auto-assign API response missing agentId/agentName."
    );
  }

  return {
    applicationId: application.id,
    agentId: parsed.agentId,
    agentName: parsed.agentName,
    source: "external",
  };
}

function extractAgentAssignment(
  body: unknown
): { agentId: string; agentName: string } | null {
  if (!body || typeof body !== "object") return null;
  const root = body as Record<string, unknown>;
  const candidate =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : root;

  const agentId =
    typeof candidate.agentId === "string"
      ? candidate.agentId
      : typeof candidate.agent_id === "string"
        ? candidate.agent_id
        : null;
  const agentName =
    typeof candidate.agentName === "string"
      ? candidate.agentName
      : typeof candidate.agent_name === "string"
        ? candidate.agent_name
        : null;

  if (!agentId || !agentName) return null;
  return { agentId, agentName };
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}
