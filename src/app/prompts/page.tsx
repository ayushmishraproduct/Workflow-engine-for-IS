import { PromptScriptIcon } from "@/components/brand-icons";
import { fetchPromptBlocksAction } from "@/lib/actions/prompt-blocks.actions";
import { PromptBuilderView } from "@/components/prompt-blocks/prompt-builder-view";

export default async function PromptsPage() {
  const result = await fetchPromptBlocksAction();
  const initialBlocks = result.success ? result.data : [];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-8">
      <header className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
          <PromptScriptIcon className="size-5" />
        </span>
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Modular Prompt Builder
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Build a reusable library of AI voice-call script components using
            static text and system-approved variables.
          </p>
        </div>
      </header>
      <PromptBuilderView initialBlocks={initialBlocks} />
    </div>
  );
}
