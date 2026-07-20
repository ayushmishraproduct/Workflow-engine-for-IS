"use server";

import {
  computeGlobalMetrics,
  computeWorkflowPerformance,
} from "@/lib/services/analytics.service";
import { listCallLogsForExport } from "@/lib/services/call-logs.service";
import type {
  ActionResult,
  AnalyticsMetricsDTO,
  CallExportRowDTO,
  WorkflowPerformanceDTO,
} from "@/types/domain";

export interface AnalyticsSnapshot {
  metrics: AnalyticsMetricsDTO;
  workflowPerformance: WorkflowPerformanceDTO[];
}

export async function fetchAnalyticsAction(): Promise<
  ActionResult<AnalyticsSnapshot>
> {
  try {
    const [metrics, workflowPerformance] = await Promise.all([
      computeGlobalMetrics(),
      computeWorkflowPerformance(),
    ]);
    return { success: true, data: { metrics, workflowPerformance } };
  } catch {
    return { success: false, error: "Failed to load analytics." };
  }
}

export async function fetchCallExportRowsAction(): Promise<
  ActionResult<CallExportRowDTO[]>
> {
  try {
    const data = await listCallLogsForExport();
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to load the report data." };
  }
}
