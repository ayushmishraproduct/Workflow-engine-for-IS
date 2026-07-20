import { FlowGraphIcon } from "@/components/brand-icons";
import { fetchPromptBlocksAction } from "@/lib/actions/prompt-blocks.actions";
import {
  fetchGileLookupsAction,
  fetchWhatsAppTemplatesAction,
  fetchWorkflowGraphsAction,
} from "@/lib/actions/workflow-graph.actions";
import { WorkflowGraphEditorLoader } from "@/components/workflow-graph/workflow-graph-editor-loader";

export default async function WorkflowsPage() {
  const [workflowsResult, promptBlocksResult, lookupsResult, templatesResult] =
    await Promise.all([
      fetchWorkflowGraphsAction(),
      fetchPromptBlocksAction(),
      fetchGileLookupsAction(),
      fetchWhatsAppTemplatesAction(),
    ]);

  const initialWorkflows = workflowsResult.success ? workflowsResult.data : [];
  const promptBlocks = promptBlocksResult.success ? promptBlocksResult.data : [];
  const gileLookups = lookupsResult.success
    ? lookupsResult.data
    : {
        groups: [],
        institutes: [],
        locations: [],
        educationTypes: [],
        stages: [],
      };
  const whatsAppTemplates = templatesResult.success ? templatesResult.data : [];

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-6 py-6">
      <header className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
          <FlowGraphIcon className="size-5" />
        </span>
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Rule Engine & Workflow Designer
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Wire up Filter, Trigger, Gate, Delay, Voice, WhatsApp, SMS, and
            Email blocks on the canvas below to build sequential or parallel
            multi-channel nudge flows.
          </p>
        </div>
      </header>
      <WorkflowGraphEditorLoader
        initialWorkflows={initialWorkflows}
        promptBlocks={promptBlocks}
        gileLookups={gileLookups}
        whatsAppTemplates={whatsAppTemplates}
      />
    </div>
  );
}
