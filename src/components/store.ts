const STORAGE_KEY = "rbv-enabled";

/** `null` means the user has not chosen yet; `undefined` means not read yet. */
let value: boolean | null | undefined;
const listeners = new Set<() => void>();

export function getStored(): boolean | null {
  if (value === undefined) {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      value = saved === null ? null : saved === "true";
    } catch {
      value = null; // Storage can be blocked by browser privacy settings.
    }
  }
  return value;
}

export function setStored(next: boolean) {
  value = next;
  try {
    localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    // Still works for this page view.
  }
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
