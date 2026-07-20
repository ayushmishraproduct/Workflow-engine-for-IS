import { randomUUID } from "node:crypto";
import type { WorkflowNodeType } from "@/types/domain";

export interface LoanFunnelStageRef {
  key: string;
  label: string;
  stageId: string;
}

export interface StandardLoanWorkflowAssets {
  stages: LoanFunnelStageRef[];
  promptBlockIds: string[];
  whatsAppTemplateIds: string[];
}

interface GraphNode {
  id: string;
  type: WorkflowNodeType;
  position: { x: number; y: number };
  data: Record<string, unknown>;
}

interface GraphEdge {
  id: string;
  source: string;
  target: string;
}

/** Horizontal distance between stage columns. */
const STAGE_GAP_X = 780;
/** Horizontal gap between the stage gate and nudge nodes. */
const NUDGE_OFFSET_X = 400;
/** Estimated rendered height of a stage gate node (stage + timing row). */
const STAGE_GATE_HEIGHT = 210;
/** Estimated height of voice / WhatsApp node cards. */
const NUDGE_NODE_HEIGHT = 150;
/** Vertical gap between stage gate bounds and nudge nodes. */
const NUDGE_GAP_Y = 64;

/**
 * One stage column = a single Stage Gate with timing (after /
 * inactivity) and duration configured on that node. From each stage:
 *   • parallel → Voice Call
 *   • parallel → WhatsApp
 *   • sequential → next stage's trigger (funnel progression)
 */
export function buildStandardLoanWorkflowGraph(
  assets: StandardLoanWorkflowAssets
): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  const triggerIds: string[] = [];

  assets.stages.forEach((stage, stageIndex) => {
    const centerX = stageIndex * STAGE_GAP_X;
    const centerY = 220;

    const triggerId = randomUUID();
    const callId = randomUUID();
    const waId = randomUUID();

    triggerIds.push(triggerId);

    const promptId =
      assets.promptBlockIds[stageIndex % assets.promptBlockIds.length];
    const templateId =
      assets.whatsAppTemplateIds[stageIndex % assets.whatsAppTemplateIds.length];

    nodes.push({
      id: triggerId,
      type: "TRIGGER",
      position: { x: centerX, y: centerY },
      data: {
        stageId: stage.stageId,
        timing: "after",
        delayMinutes: 0,
        isStageGate: true,
      },
    });
    nodes.push({
      id: callId,
      type: "ACTION_CALL",
      position: {
        x: centerX + NUDGE_OFFSET_X,
        y: centerY - NUDGE_GAP_Y - NUDGE_NODE_HEIGHT,
      },
      data: { promptBlockId: promptId },
    });
    nodes.push({
      id: waId,
      type: "ACTION_WHATSAPP",
      position: {
        x: centerX + NUDGE_OFFSET_X,
        y: centerY + STAGE_GATE_HEIGHT + NUDGE_GAP_Y,
      },
      data: { templateId },
    });

    // Nudges fire in parallel with each other (not Voice → WhatsApp).
    edges.push({ id: randomUUID(), source: triggerId, target: callId });
    edges.push({ id: randomUUID(), source: triggerId, target: waId });
  });

  // Funnel progression: each stage links forward to the next stage trigger.
  for (let i = 0; i < triggerIds.length - 1; i++) {
    edges.push({
      id: randomUUID(),
      source: triggerIds[i]!,
      target: triggerIds[i + 1]!,
    });
  }

  return { nodes, edges };
}
