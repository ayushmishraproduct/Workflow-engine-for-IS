import { prisma } from "@/lib/prisma";
import type {
  AnalyticsMetricsDTO,
  WorkflowAttemptBreakdownDTO,
  WorkflowPerformanceDTO,
} from "@/types/domain";

const POSITIVE_INTENTS = new Set(["INTERESTED", "CALLBACK_REQUESTED"]);
/** Connected calls shorter than this are treated as a dropped/failed connection. */
const DROPPED_CALL_THRESHOLD_SECONDS = 10;

function toPercent(numerator: number, denominator: number): number {
  if (denominator === 0) return 0;
  return Math.round((numerator / denominator) * 1000) / 10; // one decimal place
}

/**
 * Consolidated Global Dashboard metrics (Reporting & Analytics section).
 *
 * Definitions (documented since these are demo heuristics rather than
 * telecom-standard formulas):
 *  - Total Calls Dialed: every attempt that actually went out (excludes
 *    still-QUEUED rows waiting to be dialed).
 *  - Connected Rate: % of dialed calls where the bot reached the lead.
 *  - Answer Rate: % of dialed calls where the line was reached at all
 *    (Connected, No Answer, or Busy) as opposed to a technical FAILED call.
 *  - Call Drop Rate: % of Connected calls that lasted less than
 *    DROPPED_CALL_THRESHOLD_SECONDS, treated as a dropped connection.
 */
export async function computeGlobalMetrics(): Promise<AnalyticsMetricsDTO> {
  const grouped = await prisma.botCallLog.groupBy({
    by: ["status"],
    _count: { _all: true },
  });

  const countByStatus = new Map(grouped.map((g) => [g.status, g._count._all]));
  const queued = countByStatus.get("QUEUED") ?? 0;
  const connected = countByStatus.get("CONNECTED") ?? 0;
  const failed = countByStatus.get("FAILED") ?? 0;
  const totalCalls = grouped.reduce((sum, g) => sum + g._count._all, 0);
  const totalCallsDialed = totalCalls - queued;

  const connectedDurations = await prisma.botCallLog.findMany({
    where: { status: "CONNECTED" },
    select: { durationSeconds: true },
  });
  const droppedCount = connectedDurations.filter(
    (c) => (c.durationSeconds ?? 0) < DROPPED_CALL_THRESHOLD_SECONDS
  ).length;

  return {
    totalCallsDialed,
    connectedRate: toPercent(connected, totalCallsDialed),
    answerRate: toPercent(totalCallsDialed - failed, totalCallsDialed),
    callDropRate: toPercent(droppedCount, connected),
  };
}

/**
 * Workflow-Level Reports: for each workflow rule, total calls made and a
 * funnel breakdown per retry-loop attempt, so ops can see e.g. whether
 * Attempt 1 or Attempt 3 yields more positive intent.
 */
export async function computeWorkflowPerformance(): Promise<WorkflowPerformanceDTO[]> {
  const workflows = await prisma.workflowRule.findMany({
    orderBy: { createdAt: "desc" },
  });
  if (workflows.length === 0) return [];

  const logs = await prisma.botCallLog.findMany({
    where: { workflowId: { in: workflows.map((w) => w.id) } },
    include: { payload: true, promptBlock: true },
  });

  const logsByWorkflow = new Map<string, typeof logs>();
  for (const log of logs) {
    if (!log.workflowId) continue;
    const bucket = logsByWorkflow.get(log.workflowId) ?? [];
    bucket.push(log);
    logsByWorkflow.set(log.workflowId, bucket);
  }

  return workflows.map((workflow) => {
    const workflowLogs = logsByWorkflow.get(workflow.id) ?? [];

    const logsByAttempt = new Map<number, typeof logs>();
    for (const log of workflowLogs) {
      const bucket = logsByAttempt.get(log.attemptNumber) ?? [];
      bucket.push(log);
      logsByAttempt.set(log.attemptNumber, bucket);
    }

    const attempts: WorkflowAttemptBreakdownDTO[] = [...logsByAttempt.entries()]
      .sort(([a], [b]) => a - b)
      .map(([attemptNumber, attemptLogs]) => {
        const connectedCalls = attemptLogs.filter((l) => l.status === "CONNECTED").length;
        const positiveIntentCalls = attemptLogs.filter(
          (l) => l.payload && POSITIVE_INTENTS.has(l.payload.customerIntent)
        ).length;
        return {
          attemptNumber,
          promptBlockName: attemptLogs[0]?.promptBlock?.name ?? null,
          totalCalls: attemptLogs.length,
          connectedCalls,
          connectRate: toPercent(connectedCalls, attemptLogs.length),
          positiveIntentCalls,
        };
      });

    const totalCalls = workflowLogs.length;
    const connectedCalls = workflowLogs.filter((l) => l.status === "CONNECTED").length;

    return {
      workflowId: workflow.id,
      workflowName: workflow.name,
      isActive: workflow.isActive,
      totalCalls,
      connectedCalls,
      connectRate: toPercent(connectedCalls, totalCalls),
      attempts,
    };
  });
}
