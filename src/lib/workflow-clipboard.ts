import type { WorkflowNodeType } from "@/types/domain";

export const WORKFLOW_CLIPBOARD_MIME = "application/vnd.nudge-console.workflow+json";

export interface WorkflowClipboardNode {
  type: WorkflowNodeType;
  position: { x: number; y: number };
  data: unknown;
}

export interface WorkflowClipboardPayload {
  version: 1;
  copiedAt: string;
  nodes: WorkflowClipboardNode[];
  edges: Array<{ sourceIndex: number; targetIndex: number }>;
}

export interface RemappedWorkflowGraph {
  nodes: Array<{
    id: string;
    type: WorkflowNodeType;
    position: { x: number; y: number };
    data: unknown;
  }>;
  edges: Array<{ id: string; source: string; target: string }>;
}

export function serializeWorkflowGraph(
  nodes: Array<{
    id: string;
    type: WorkflowNodeType;
    position: { x: number; y: number };
    data: unknown;
  }>,
  edges: Array<{ id: string; source: string; target: string }>
): WorkflowClipboardPayload {
  const indexById = new Map(nodes.map((node, index) => [node.id, index]));

  return {
    version: 1,
    copiedAt: new Date().toISOString(),
    nodes: nodes.map(({ type, position, data }) => ({ type, position, data })),
    edges: edges
      .map((edge) => {
        const sourceIndex = indexById.get(edge.source);
        const targetIndex = indexById.get(edge.target);
        if (sourceIndex === undefined || targetIndex === undefined) return null;
        return { sourceIndex, targetIndex };
      })
      .filter((edge): edge is { sourceIndex: number; targetIndex: number } =>
        Boolean(edge)
      ),
  };
}

export function parseWorkflowClipboard(raw: string): WorkflowClipboardPayload {
  const parsed = JSON.parse(raw) as WorkflowClipboardPayload;
  if (parsed.version !== 1 || !Array.isArray(parsed.nodes)) {
    throw new Error("Unrecognized workflow clipboard format.");
  }
  return parsed;
}

/** Rehydrates a clipboard payload with fresh node/edge IDs for paste. */
export function remapWorkflowClipboard(
  payload: WorkflowClipboardPayload,
  idFactory: () => string = () => crypto.randomUUID()
): RemappedWorkflowGraph {
  const nodeIds = payload.nodes.map(() => idFactory());

  const nodes = payload.nodes.map((node, index) => ({
    id: nodeIds[index]!,
    type: node.type,
    position: node.position,
    data: node.data,
  }));

  const edges = payload.edges.map((edge) => ({
    id: idFactory(),
    source: nodeIds[edge.sourceIndex]!,
    target: nodeIds[edge.targetIndex]!,
  }));

  return { nodes, edges };
}

export async function copyWorkflowToClipboard(
  nodes: RemappedWorkflowGraph["nodes"],
  edges: RemappedWorkflowGraph["edges"]
): Promise<void> {
  const payload = serializeWorkflowGraph(nodes, edges);
  const text = JSON.stringify(payload);

  if (navigator.clipboard?.write) {
    await navigator.clipboard.write([
      new ClipboardItem({
        [WORKFLOW_CLIPBOARD_MIME]: new Blob([text], {
          type: WORKFLOW_CLIPBOARD_MIME,
        }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      }),
    ]);
    return;
  }

  await navigator.clipboard.writeText(text);
}

export async function readWorkflowFromClipboard(): Promise<WorkflowClipboardPayload> {
  if (navigator.clipboard?.read) {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      if (item.types.includes(WORKFLOW_CLIPBOARD_MIME)) {
        const blob = await item.getType(WORKFLOW_CLIPBOARD_MIME);
        return parseWorkflowClipboard(await blob.text());
      }
    }
  }

  const text = await navigator.clipboard.readText();
  return parseWorkflowClipboard(text);
}
