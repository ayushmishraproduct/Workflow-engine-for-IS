"use client";

import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkflowPerformanceDTO } from "@/types/domain";

interface WorkflowPerformanceTableProps {
  workflows: WorkflowPerformanceDTO[];
}

/** Module 3/5 crossover: per-workflow call volume with a retry-attempt breakdown. */
export function WorkflowPerformanceTable({ workflows }: WorkflowPerformanceTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(workflows[0]?.workflowId ?? null);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecks className="size-4 text-primary" />
          Workflow Performance
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Total calls per workflow, broken down by retry-loop attempt.
        </p>
      </CardHeader>
      <CardContent>
        {workflows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No workflows have made any calls yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
                  <th className="w-8 px-3 py-2" />
                  <th className="px-3 py-2">Workflow</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Total Calls</th>
                  <th className="px-3 py-2">Connected</th>
                  <th className="px-3 py-2">Connect Rate</th>
                </tr>
              </thead>
              <tbody>
                {workflows.map((workflow) => {
                  const isExpanded = expandedId === workflow.workflowId;
                  return (
                    <Fragment key={workflow.workflowId}>
                      <tr
                        onClick={() =>
                          setExpandedId(isExpanded ? null : workflow.workflowId)
                        }
                        className="cursor-pointer border-b border-border last:border-b-0 hover:bg-muted/30"
                      >
                        <td className="px-3 py-2.5 text-muted-foreground">
                          {isExpanded ? (
                            <ChevronDown className="size-4" />
                          ) : (
                            <ChevronRight className="size-4" />
                          )}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-foreground">
                          {workflow.workflowName}
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge variant={workflow.isActive ? "default" : "outline"}>
                            {workflow.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5">{workflow.totalCalls}</td>
                        <td className="px-3 py-2.5">{workflow.connectedCalls}</td>
                        <td className="px-3 py-2.5">{workflow.connectRate}%</td>
                      </tr>
                      {isExpanded && (
                        <tr key={`${workflow.workflowId}-detail`} className="border-b border-border last:border-b-0 bg-muted/20">
                          <td colSpan={6} className="px-3 py-3">
                            {workflow.attempts.length === 0 ? (
                              <p className="text-xs text-muted-foreground">
                                No call attempts recorded for this workflow yet.
                              </p>
                            ) : (
                              <div className="overflow-x-auto rounded-lg border border-border bg-background">
                                <table className="w-full min-w-[560px] text-left text-xs">
                                  <thead>
                                    <tr className="border-b border-border bg-muted/30 font-semibold text-muted-foreground uppercase">
                                      <th className="px-3 py-1.5">Attempt</th>
                                      <th className="px-3 py-1.5">Prompt Used</th>
                                      <th className="px-3 py-1.5">Calls</th>
                                      <th className="px-3 py-1.5">Connected</th>
                                      <th className="px-3 py-1.5">Connect Rate</th>
                                      <th className="px-3 py-1.5">Positive Intent</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {workflow.attempts.map((attempt) => (
                                      <tr
                                        key={attempt.attemptNumber}
                                        className="border-b border-border last:border-b-0"
                                      >
                                        <td className="px-3 py-1.5 font-medium text-foreground">
                                          #{attempt.attemptNumber}
                                        </td>
                                        <td className="px-3 py-1.5">
                                          {attempt.promptBlockName ?? "—"}
                                        </td>
                                        <td className="px-3 py-1.5">{attempt.totalCalls}</td>
                                        <td className="px-3 py-1.5">{attempt.connectedCalls}</td>
                                        <td className="px-3 py-1.5">{attempt.connectRate}%</td>
                                        <td className="px-3 py-1.5">{attempt.positiveIntentCalls}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
