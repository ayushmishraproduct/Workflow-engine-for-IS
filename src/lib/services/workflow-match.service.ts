/**
 * @deprecated Import from `@/lib/workflow-match` instead.
 * Re-exported for any lingering server-only call sites.
 */
export {
  filterHasConstraints,
  filterMatchesSubject,
  isCatchAllWorkflow,
  resolveWorkflowsForSubject,
  specificityScore,
  workflowMatchesSubject,
  type ResolvedWorkflowMatch,
  type WorkflowMatchResolution,
  type WorkflowMatchSubject,
} from "@/lib/workflow-match";
