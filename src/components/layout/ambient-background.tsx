/**
 * Soft, fixed color washes behind every page's content. Purely decorative
 * (non-interactive, z-indexed behind everything) -- gives the app some
 * depth instead of a flat single-color canvas, without competing with the
 * workflow board's own background.
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -top-32 -right-24 size-[32rem] rounded-full bg-primary/15 blur-[110px] dark:bg-primary/10" />
      <div className="absolute top-1/2 -left-32 size-[28rem] -translate-y-1/2 rounded-full bg-violet-400/15 blur-[110px] dark:bg-violet-500/10" />
      <div className="absolute -bottom-40 right-1/4 size-[26rem] rounded-full bg-emerald-300/10 blur-[110px] dark:bg-emerald-500/10" />
    </div>
  );
}
