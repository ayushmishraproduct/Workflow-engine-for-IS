import Link from "next/link";
import {
  FlowGraphIcon,
  NudgeMarkIcon,
  PromptScriptIcon,
  TargetReachIcon,
} from "@/components/brand-icons";

const CARDS = [
  {
    href: "/prompts",
    icon: PromptScriptIcon,
    title: "Modular Prompt Builder",
    accent: "blue",
  },
  {
    href: "/workflows",
    icon: FlowGraphIcon,
    title: "Rule Engine & Workflow Designer",
    accent: "violet",
  },
  {
    href: "/campaigns",
    icon: TargetReachIcon,
    title: "Campaign Control & Execution",
    accent: "emerald",
  },
] as const;

const ACCENT_STYLES = {
  blue: {
    bar: "from-blue-500 to-blue-400",
    icon: "bg-blue-500/10 text-blue-600 group-hover:bg-blue-500/20 dark:text-blue-400",
    ring: "hover:border-blue-400/50",
  },
  violet: {
    bar: "from-violet-500 to-violet-400",
    icon: "bg-violet-500/10 text-violet-600 group-hover:bg-violet-500/20 dark:text-violet-400",
    ring: "hover:border-violet-400/50",
  },
  emerald: {
    bar: "from-emerald-500 to-emerald-400",
    icon: "bg-emerald-500/10 text-emerald-600 group-hover:bg-emerald-500/20 dark:text-emerald-400",
    ring: "hover:border-emerald-400/50",
  },
} satisfies Record<(typeof CARDS)[number]["accent"], Record<string, string>>;

export default function Home() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center gap-10 px-6 py-24 text-center">
      <div className="flex flex-col items-center gap-4">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-sm ring-1 ring-primary/20">
          <NudgeMarkIcon className="size-7" />
        </span>
        <div>
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            Multi-channel nudge orchestration
          </span>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Nudge Console
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Configure the modular prompt library, node-graph workflow engine,
            and campaign execution/reporting tools that power automated{" "}
            <span className="font-medium text-foreground">voice call</span>{" "}
            and{" "}
            <span className="font-medium text-foreground">
              WhatsApp nudge
            </span>{" "}
            campaigns from one console.
          </p>
        </div>
      </div>
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((card) => {
          const styles = ACCENT_STYLES[card.accent];
          return (
            <Link
              key={card.href}
              href={card.href}
              className={`group relative flex items-center gap-3 overflow-hidden rounded-xl border border-border bg-card p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${styles.ring}`}
            >
              <span
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${styles.bar}`}
              />
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors ${styles.icon}`}
              >
                <card.icon className="size-5" />
              </span>
              <span className="font-semibold text-foreground">{card.title}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
