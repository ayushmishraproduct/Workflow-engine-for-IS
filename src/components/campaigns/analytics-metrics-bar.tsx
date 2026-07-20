import { CheckCircle2, PhoneIncoming, TrendingDown } from "lucide-react";
import { VoiceWaveIcon } from "@/components/brand-icons";
import type { AnalyticsMetricsDTO } from "@/types/domain";

interface AnalyticsMetricsBarProps {
  metrics: AnalyticsMetricsDTO;
}

export function AnalyticsMetricsBar({ metrics }: AnalyticsMetricsBarProps) {
  const cards = [
    {
      label: "Total Calls Dialed",
      value: metrics.totalCallsDialed.toLocaleString(),
      icon: VoiceWaveIcon,
      badge: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
      bar: "from-slate-400 to-slate-500",
    },
    {
      label: "Connected Rate",
      value: `${metrics.connectedRate}%`,
      icon: CheckCircle2,
      badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      bar: "from-emerald-500 to-emerald-400",
    },
    {
      label: "Answer Rate",
      value: `${metrics.answerRate}%`,
      icon: PhoneIncoming,
      badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      bar: "from-blue-500 to-blue-400",
    },
    {
      label: "Call Drop Rate",
      value: `${metrics.callDropRate}%`,
      icon: TrendingDown,
      badge: "bg-red-500/10 text-red-600 dark:text-red-400",
      bar: "from-red-500 to-red-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="relative overflow-hidden rounded-xl border border-border bg-card p-4 shadow-sm"
        >
          <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.bar}`} />
          <div className="flex items-center gap-3">
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${card.badge}`}>
              <card.icon className="size-4.5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
              <p className="mt-0.5 text-2xl font-semibold text-foreground">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
