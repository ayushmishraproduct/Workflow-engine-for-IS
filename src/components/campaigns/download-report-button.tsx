"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildCsvContent, downloadTextFile } from "@/lib/csv";
import { fetchCallExportRowsAction } from "@/lib/actions/analytics.actions";

const EXPORT_HEADERS = [
  "Call ID",
  "Application ID",
  "Student Name",
  "Phone",
  "Workflow",
  "Attempt",
  "Status",
  "Customer Intent",
  "Duration (s)",
  "Initiated At",
  "Transcript",
];

/** Module 5: client-side generates and downloads a consolidated CSV report. */
export function DownloadReportButton() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDownload() {
    setError(null);
    startTransition(async () => {
      const result = await fetchCallExportRowsAction();
      if (!result.success) {
        setError(result.error);
        return;
      }
      const csv = buildCsvContent(
        EXPORT_HEADERS,
        result.data.map((row) => [
          row.callId,
          row.applicationId,
          row.studentName,
          row.phone,
          row.workflowName ?? "Manual",
          row.attemptNumber,
          row.status,
          row.customerIntent ?? "",
          row.durationSeconds ?? "",
          row.initiatedAt ?? "",
          row.transcript.replace(/\n/g, " | "),
        ])
      );
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      downloadTextFile(`campaign-report-${timestamp}.csv`, csv);
    });
  }

  return (
    <div className="flex items-center gap-3">
      <Button type="button" onClick={handleDownload} disabled={isPending}>
        {isPending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Download className="size-3.5" />
        )}
        Download Consolidated Report
      </Button>
      {error && (
        <span className="flex items-center gap-1 text-xs text-destructive">
          <AlertTriangle className="size-3" />
          {error}
        </span>
      )}
    </div>
  );
}
