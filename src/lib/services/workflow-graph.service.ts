import { Prisma, type WorkflowNodeType as PrismaWorkflowNodeType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  WorkflowEdgeDTO,
  WorkflowGraphDTO,
  WorkflowNodeDTO,
} from "@/types/domain";

export class WorkflowRuleNameConflictError extends Error {
  constructor(name: string) {
    super(`A workflow named "${name}" already exists.`);
    this.name = "WorkflowRuleNameConflictError";
  }
}

const workflowGraphWithRelations =
  Prisma.validator<Prisma.WorkflowRuleDefaultArgs>()({
    include: {
      nodes: true,
      edges: true,
    },
  });

type WorkflowGraphWithRelations = Prisma.WorkflowRuleGetPayload<
  typeof workflowGraphWithRelations
>;

function parseNodeData(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return {};
  }
}

export function toWorkflowGraphDTO(
  record: WorkflowGraphWithRelations
): WorkflowGraphDTO {
  const nodes: WorkflowNodeDTO[] = record.nodes.map((node) => ({
    id: node.id,
    type: node.type,
    position: { x: node.positionX, y: node.positionY },
    data: parseNodeData(node.data) as WorkflowNodeDTO["data"],
  }));

  const edges: WorkflowEdgeDTO[] = record.edges.map((edge) => ({
    id: edge.id,
    source: edge.sourceNodeId,
    target: edge.targetNodeId,
  }));

  return {
    id: record.id,
    name: record.name,
    isActive: record.isActive,
    suppressCatchAll: record.suppressCatchAll,
    nodes,
    edges,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function listWorkflowGraphs(): Promise<WorkflowGraphDTO[]> {
  const records = await prisma.workflowRule.findMany({
    ...workflowGraphWithRelations,
    orderBy: { createdAt: "desc" },
  });
  return records.map(toWorkflowGraphDTO);
}

export async function getWorkflowGraphById(
  id: string
): Promise<WorkflowGraphDTO | null> {
  const record = await prisma.workflowRule.findUnique({
    where: { id },
    ...workflowGraphWithRelations,
  });
  return record ? toWorkflowGraphDTO(record) : null;
}

async function assertNameIsAvailable(name: string, excludeId?: string) {
  const existing = await prisma.workflowRule.findUnique({ where: { name } });
  if (existing && existing.id !== excludeId) {
    throw new WorkflowRuleNameConflictError(name);
  }
}

export interface WorkflowGraphServiceInput {
  name: string;
  isActive?: boolean;
  suppressCatchAll?: boolean;
  nodes: Array<{
    id: string;
    type: PrismaWorkflowNodeType;
    position: { x: number; y: number };
    data: unknown;
  }>;
  edges: Array<{ id: string; source: string; target: string }>;
}

export async function createWorkflowGraph(
  input: WorkflowGraphServiceInput
): Promise<WorkflowGraphDTO> {
  await assertNameIsAvailable(input.name);

  const created = await prisma.$transaction(async (tx) => {
    const rule = await tx.workflowRule.create({
      data: {
        name: input.name,
        isActive: input.isActive ?? true,
        suppressCatchAll: input.suppressCatchAll ?? true,
        nodes: {
          create: input.nodes.map((node) => ({
            id: node.id,
            type: node.type,
            positionX: node.position.x,
            positionY: node.position.y,
            data: JSON.stringify(node.data ?? {}),
          })),
        },
      },
    });
    if (input.edges.length > 0) {
      await tx.workflowEdge.createMany({
        data: input.edges.map((edge) => ({
          id: edge.id,
          workflowId: rule.id,
          sourceNodeId: edge.source,
          targetNodeId: edge.target,
        })),
      });
    }
    return tx.workflowRule.findUniqueOrThrow({
      where: { id: rule.id },
      ...workflowGraphWithRelations,
    });
  });

  return toWorkflowGraphDTO(created);
}

export async function updateWorkflowGraph(
  id: string,
  input: WorkflowGraphServiceInput
): Promise<WorkflowGraphDTO> {
  await assertNameIsAvailable(input.name, id);

  const updated = await prisma.$transaction(async (tx) => {
    // The graph is fully replaced on every save, which keeps the canvas
    // editor's client-side node/edge diffing trivial (no per-row patching).
    await tx.workflowEdge.deleteMany({ where: { workflowId: id } });
    await tx.workflowNode.deleteMany({ where: { workflowId: id } });

    await tx.workflowRule.update({
      where: { id },
      data: {
        name: input.name,
        isActive: input.isActive ?? true,
        suppressCatchAll: input.suppressCatchAll ?? true,
        nodes: {
          create: input.nodes.map((node) => ({
            id: node.id,
            type: node.type,
            positionX: node.position.x,
            positionY: node.position.y,
            data: JSON.stringify(node.data ?? {}),
          })),
        },
      },
    });

    if (input.edges.length > 0) {
      await tx.workflowEdge.createMany({
        data: input.edges.map((edge) => ({
          id: edge.id,
          workflowId: id,
          sourceNodeId: edge.source,
          targetNodeId: edge.target,
        })),
      });
    }

    return tx.workflowRule.findUniqueOrThrow({
      where: { id },
      ...workflowGraphWithRelations,
    });
  });

  return toWorkflowGraphDTO(updated);
}

export async function deleteWorkflowGraph(id: string): Promise<void> {
  await prisma.workflowRule.delete({ where: { id } });
}
