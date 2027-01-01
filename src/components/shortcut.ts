/** Checks a keyboard event against a shortcut such as `"ctrl+alt+b"`. */
export function matchesShortcut(event: KeyboardEvent, shortcut: string) {
  const parts = shortcut.toLowerCase().split("+").map((p) => p.trim());
  const key = parts.pop();
  if (!key) return false;

  // macOS turns alt+b into "∫", so also compare the physical key.
  const keyMatches =
    event.key?.toLowerCase() === key ||
    (event.altKey && event.code?.toLowerCase() === `key${key}`);

  return (
    keyMatches &&
    event.ctrlKey === parts.includes("ctrl") &&
    event.altKey === parts.includes("alt") &&
    event.shiftKey === parts.includes("shift") &&
    event.metaKey === (parts.includes("meta") || parts.includes("cmd"))
  );
}

export function isTyping(event: KeyboardEvent) {
  const el = event.target;
  return (
    el instanceof HTMLElement &&
    (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
  );
}
