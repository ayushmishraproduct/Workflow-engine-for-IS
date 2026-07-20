import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `true` once the component has hydrated on the client, `false` during SSR
 * and the first client render. Used to gate rendering of theme-dependent UI
 * (e.g. `next-themes`'s `resolvedTheme`) that the server can't know ahead of
 * time, without the "setState inside an effect" anti-pattern.
 */
export function useHasMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
