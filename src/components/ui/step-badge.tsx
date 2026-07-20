/** A tiny numbered circle used to give multi-field forms a guided, step-by-step feel. */
export function StepBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary">
      {children}
    </span>
  );
}
