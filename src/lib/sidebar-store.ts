const STORAGE_KEY = "nudge-console:sidebar-collapsed";

type Listener = () => void;
const listeners = new Set<Listener>();

/**
 * Tiny external store (for `useSyncExternalStore`) instead of a
 * `useState` + `useEffect(() => setState(...), [])` pair -- reading
 * localStorage synchronously here means the sidebar never has to guess a
 * default and "flip" after mount.
 */
export function getSidebarCollapsed(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(STORAGE_KEY) === "1";
}

export function getSidebarCollapsedServerSnapshot(): boolean {
  return false;
}

export function setSidebarCollapsed(value: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  listeners.forEach((listener) => listener());
}

export function subscribeSidebarCollapsed(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
