import { TargetReachIcon } from "@/components/brand-icons";
import { fetchApplicationsAction } from "@/lib/actions/campaign.actions";
import { fetchAnalyticsAction } from "@/lib/actions/analytics.actions";
import { CampaignControlView } from "@/components/campaigns/campaign-control-view";

export default async function CampaignsPage() {
  const [applicationsResult, analyticsResult] = await Promise.all([
    fetchApplicationsAction(),
    fetchAnalyticsAction(),
  ]);

  const initialApplications = applicationsResult.success ? applicationsResult.data : [];
  const initialAnalytics = analyticsResult.success
    ? analyticsResult.data
    : {
        metrics: { totalCallsDialed: 0, connectedRate: 0, answerRate: 0, callDropRate: 0 },
        workflowPerformance: [],
      };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-8">
      <header className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <TargetReachIcon className="size-5" />
        </span>
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Campaign Control & Execution
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Bulk-upload calling lists and monitor connect rates and workflow
            performance in real time.
          </p>
        </div>
      </header>
      <CampaignControlView
        initialApplications={initialApplications}
        initialAnalytics={initialAnalytics}
      />
    </div>
  );
}
