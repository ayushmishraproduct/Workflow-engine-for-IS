"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import {
  FlowGraphIcon,
  NudgeMarkIcon,
  PromptScriptIcon,
  TargetReachIcon,
} from "@/components/brand-icons";
import { cn } from "@/lib/utils";
import {
  getSidebarCollapsed,
  getSidebarCollapsedServerSnapshot,
  setSidebarCollapsed,
  subscribeSidebarCollapsed,
} from "@/lib/sidebar-store";

const NAV_ITEMS = [
  { href: "/prompts", label: "Prompt Builder", icon: PromptScriptIcon },
  { href: "/workflows", label: "Workflow Designer", icon: FlowGraphIcon },
  { href: "/campaigns", label: "Campaign Control", icon: TargetReachIcon },
];

/** Persistent, collapsible left sidebar connecting the app's main sections. */
export function SidebarNav() {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(
    subscribeSidebarCollapsed,
    getSidebarCollapsed,
    getSidebarCollapsedServerSnapshot
  );

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-screen shrink-0 flex-col border-r border-border bg-sidebar transition-[width] duration-200 ease-in-out",
        collapsed ? "w-[68px]" : "w-64"
      )}
    >
      <div className="flex items-center gap-2.5 border-b border-sidebar-border px-4 py-4">
        <Link
          href="/"
          title="Nudge Console"
          className="flex min-w-0 flex-1 items-center gap-2.5"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <NudgeMarkIcon className="size-4.5" />
          </span>
          {!collapsed && (
            <span className="truncate font-heading font-bold text-sidebar-foreground">
              Nudge Console
            </span>
          )}
        </Link>
        {!collapsed && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
          >
            <PanelLeftClose className="size-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <button
          type="button"
          onClick={() => setSidebarCollapsed(false)}
          title="Expand sidebar"
          aria-label="Expand sidebar"
          className="mx-auto mt-2 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
        >
          <PanelLeftOpen className="size-4" />
        </button>
      )}

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        {NAV_ITEMS.map((item) => {
          const active = pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
              )}
            >
              <Icon className={cn("size-4 shrink-0", active && "text-primary")} />
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>
      {!collapsed && (
        <div className="border-t border-sidebar-border px-5 py-3 text-xs text-muted-foreground">
          Nudge Console &middot; Voice + WhatsApp &middot; Demo Build
        </div>
      )}
    </aside>
  );
}
