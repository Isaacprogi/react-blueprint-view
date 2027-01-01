import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import type { ReactElement } from "react";
import { createPortal } from "react-dom";
import { activateBlueprint } from "./blueprint";
import { BlueprintContext } from "./context";
import { startInspector } from "./inspector";
import { InternalToggle } from "./InternalToggle";
import { isTyping, matchesShortcut } from "./shortcut";
import { getStored, setStored, subscribe } from "./store";
import type { ProviderProps } from "../../utils/type";

const noopSubscribe = () => () => {};

export function BlueprintProvider({
  children,
  showToggle = true,
  togglePosition = "bottom-left",
  defaultEnabled = false,
  shortcut,
  inspect = false,
}: ProviderProps): ReactElement {
  // False on the server and during hydration, so the markup always matches.
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const enabled = useSyncExternalStore(
    subscribe,
    () => getStored() ?? defaultEnabled,
    () => false
  );

  const toggle = useCallback(
    () => setStored(!(getStored() ?? defaultEnabled)),
    [defaultEnabled]
  );

  useEffect(() => {
    if (enabled) return activateBlueprint();
  }, [enabled]);

  useEffect(() => {
    if (enabled && inspect) return startInspector();
  }, [enabled, inspect]);

  useEffect(() => {
    if (!shortcut) return;

    const hasModifier = /(ctrl|alt|meta|cmd)\s*\+/i.test(shortcut);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || !matchesShortcut(event, shortcut)) return;
      if (!hasModifier && isTyping(event)) return;
      event.preventDefault();
      toggle();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shortcut, toggle]);

  const context = useMemo(
    () => ({ enabled, toggle, setEnabled: setStored }),
    [enabled, toggle]
  );

  return (
    <BlueprintContext.Provider value={context}>
      {children}

      {showToggle &&
        mounted &&
        createPortal(
          <InternalToggle
            enabled={enabled}
            toggle={toggle}
            position={togglePosition}
          />,
          document.body
        )}
    </BlueprintContext.Provider>
  );
}
