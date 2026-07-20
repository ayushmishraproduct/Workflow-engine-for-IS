"use client";

import { useState } from "react";
import { BarChart3, RefreshCcw, Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fetchAnalyticsAction, type AnalyticsSnapshot } from "@/lib/actions/analytics.actions";
import { BulkUploadPanel } from "@/components/campaigns/bulk-upload-panel";
import { AnalyticsMetricsBar } from "@/components/campaigns/analytics-metrics-bar";
import { WorkflowPerformanceTable } from "@/components/campaigns/workflow-performance-table";
import { DownloadReportButton } from "@/components/campaigns/download-report-button";
import type { ApplicationDTO } from "@/types/domain";

interface CampaignControlViewProps {
  initialApplications: ApplicationDTO[];
  initialAnalytics: AnalyticsSnapshot;
}

type Tab = "execution" | "analytics";

export function CampaignControlView({
  initialApplications,
  initialAnalytics,
}: CampaignControlViewProps) {
  const [tab, setTab] = useState<Tab>("execution");
  const [applications, setApplications] = useState<ApplicationDTO[]>(initialApplications);
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot>(initialAnalytics);
  const [isRefreshingAnalytics, setIsRefreshingAnalytics] = useState(false);

  async function refreshAnalytics() {
    setIsRefreshingAnalytics(true);
    const result = await fetchAnalyticsAction();
    if (result.success) {
      setAnalytics(result.data);
    }
    setIsRefreshingAnalytics(false);
  }

  // Analytics reflect calls triggered from the Execution tab, so pull a
  // fresh snapshot whenever the user switches over to review it.
  function handleTabChange(nextTab: Tab) {
    setTab(nextTab);
    if (nextTab === "analytics") {
      void refreshAnalytics();
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="inline-flex w-fit rounded-lg border border-input bg-muted/30 p-1">
        <TabButton
          active={tab === "execution"}
          icon={Upload}
          label="Upload Leads"
          onClick={() => handleTabChange("execution")}
        />
        <TabButton
          active={tab === "analytics"}
          icon={BarChart3}
          label="Analytics & Reports"
          onClick={() => handleTabChange("analytics")}
        />
      </div>

      {tab === "execution" ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {applications.length} lead{applications.length === 1 ? "" : "s"} in the system
                </p>
                <p className="text-xs text-muted-foreground">
                  New leads flow into whichever workflow matches their GILE + stage.
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-foreground">Upload a calling list</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Drop a CSV/XLSX with Phone, Name, Target Stage, and an optional Assigned Prompt
                Tag. Matching workflows pick these leads up automatically.
              </p>
            </div>
            <BulkUploadPanel
              onImported={(result) => {
                setApplications((prev) => [...result.created, ...prev]);
              }}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Live metrics computed from all recorded bot call attempts.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refreshAnalytics()}
              disabled={isRefreshingAnalytics}
            >
              <RefreshCcw className={cn("size-3.5", isRefreshingAnalytics && "animate-spin")} />
              Refresh
            </Button>
          </div>
          <AnalyticsMetricsBar metrics={analytics.metrics} />
          <WorkflowPerformanceTable workflows={analytics.workflowPerformance} />
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="mb-3 text-sm text-muted-foreground">
              Export every call attempt (transcripts + captured intents) recorded so far.
            </p>
            <DownloadReportButton />
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  icon: Icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-background text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  );
}
