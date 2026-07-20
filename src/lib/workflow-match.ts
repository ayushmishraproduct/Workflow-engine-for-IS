import type {
  ApplicationStatus,
  LeadType,
  WorkflowFilters,
  WorkflowGraphDTO,
  WorkflowNodeDTO,
} from "@/types/domain";

/**
 * Pure, client-safe workflow matching helpers.
 * Kept free of Prisma / Node-only imports so React client components can
 * call them without pulling the database client into the browser bundle.
 */

export interface WorkflowMatchSubject {
  groupId: string | null;
  instituteId: string | null;
  locationId: string | null;
  educationTypeId: string | null;
  leadType: LeadType;
  applicationStatus: ApplicationStatus;
}

export interface ResolvedWorkflowMatch {
  workflow: WorkflowGraphDTO;
  specificity: number;
  isCatchAll: boolean;
}

export interface WorkflowMatchResolution {
  selected: ResolvedWorkflowMatch[];
  suppressedBySpecificity: ResolvedWorkflowMatch[];
  suppressedCatchAll: ResolvedWorkflowMatch[];
}

function asFilterData(data: unknown): WorkflowFilters {
  const d = (data ?? {}) as Partial<WorkflowFilters>;
  return {
    groupId: d.groupId ?? null,
    instituteId: d.instituteId ?? null,
    locationId: d.locationId ?? null,
    educationTypeId: d.educationTypeId ?? null,
    leadTypes: Array.isArray(d.leadTypes) ? d.leadTypes : [],
    applicationStatuses: Array.isArray(d.applicationStatuses)
      ? d.applicationStatuses
      : [],
  };
}

/** True when a single Filter node has at least one real constraint. */
export function filterHasConstraints(filters: WorkflowFilters): boolean {
  return (
    filters.groupId != null ||
    filters.instituteId != null ||
    filters.locationId != null ||
    filters.educationTypeId != null ||
    filters.leadTypes.length > 0 ||
    filters.applicationStatuses.length > 0
  );
}

/**
 * A workflow is a catch-all / "standard" flow when it has no constraining
 * Filter nodes (no filters at all, or only wildcard filters).
 */
export function isCatchAllWorkflow(
  nodes: Array<Pick<WorkflowNodeDTO, "type" | "data">>
): boolean {
  const filterNodes = nodes.filter((n) => n.type === "FILTER");
  if (filterNodes.length === 0) return true;
  return filterNodes.every(
    (node) => !filterHasConstraints(asFilterData(node.data))
  );
}

/**
 * Specificity score: Location > Institute > Group > Education Type >
 * operational multi-selects.
 */
export function specificityScore(
  nodes: Array<Pick<WorkflowNodeDTO, "type" | "data">>
): number {
  let score = 0;
  for (const node of nodes) {
    if (node.type !== "FILTER") continue;
    const f = asFilterData(node.data);
    if (f.locationId) score += 40;
    if (f.instituteId) score += 30;
    if (f.groupId) score += 20;
    if (f.educationTypeId) score += 10;
    if (f.leadTypes.length > 0) score += 5;
    if (f.applicationStatuses.length > 0) score += 5;
  }
  return score;
}

function dimensionMatches(
  filterValue: string | null,
  subjectValue: string | null
): boolean {
  if (filterValue == null) return true;
  return filterValue === subjectValue;
}

function multiSelectMatches<T>(allowed: T[], value: T): boolean {
  if (allowed.length === 0) return true;
  return allowed.includes(value);
}

export function filterMatchesSubject(
  filters: WorkflowFilters,
  subject: WorkflowMatchSubject
): boolean {
  return (
    dimensionMatches(filters.groupId, subject.groupId) &&
    dimensionMatches(filters.instituteId, subject.instituteId) &&
    dimensionMatches(filters.locationId, subject.locationId) &&
    dimensionMatches(filters.educationTypeId, subject.educationTypeId) &&
    multiSelectMatches(filters.leadTypes, subject.leadType) &&
    multiSelectMatches(filters.applicationStatuses, subject.applicationStatus)
  );
}

export function workflowMatchesSubject(
  workflow: Pick<WorkflowGraphDTO, "nodes">,
  subject: WorkflowMatchSubject
): boolean {
  const filterNodes = workflow.nodes.filter((n) => n.type === "FILTER");
  if (filterNodes.length === 0) return true;
  return filterNodes.every((node) =>
    filterMatchesSubject(asFilterData(node.data), subject)
  );
}

/**
 * Resolves which active workflows should fire for a lead.
 *
 * 1. Only active matching workflows are candidates.
 * 2. Among scoped (filtered) matches, only the most specific win.
 * 3. Catch-all runs when no scoped winner exists, or every scoped winner
 *    has `suppressCatchAll === false`.
 */
export function resolveWorkflowsForSubject(
  workflows: WorkflowGraphDTO[],
  subject: WorkflowMatchSubject
): WorkflowMatchResolution {
  const matching = workflows
    .filter((w) => w.isActive && workflowMatchesSubject(w, subject))
    .map((workflow) => {
      const isCatchAll = isCatchAllWorkflow(workflow.nodes);
      return {
        workflow,
        isCatchAll,
        specificity: isCatchAll ? 0 : specificityScore(workflow.nodes),
      } satisfies ResolvedWorkflowMatch;
    });

  const scoped = matching.filter((m) => !m.isCatchAll);
  const catchAll = matching.filter((m) => m.isCatchAll);

  if (scoped.length === 0) {
    return {
      selected: catchAll,
      suppressedBySpecificity: [],
      suppressedCatchAll: [],
    };
  }

  const maxSpecificity = Math.max(...scoped.map((m) => m.specificity));
  const winners = scoped.filter((m) => m.specificity === maxSpecificity);
  const suppressedBySpecificity = scoped.filter(
    (m) => m.specificity < maxSpecificity
  );

  const blocksCatchAll = winners.some((m) => m.workflow.suppressCatchAll);
  if (blocksCatchAll) {
    return {
      selected: winners,
      suppressedBySpecificity,
      suppressedCatchAll: catchAll,
    };
  }

  return {
    selected: [...winners, ...catchAll],
    suppressedBySpecificity,
    suppressedCatchAll: [],
  };
}
