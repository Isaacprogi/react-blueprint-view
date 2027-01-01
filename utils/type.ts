import type { ReactNode } from "react";

export type TogglePosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type BlueprintContextType = {
  enabled: boolean;
  toggle: () => void;
  setEnabled: (enabled: boolean) => void;
};

export type ProviderProps = {
  children?: ReactNode;
  /** Show the floating toggle button. Default: `true`. */
  showToggle?: boolean;
  /** Corner the toggle button sits in. Default: `"bottom-left"`. */
  togglePosition?: TogglePosition;
  /** Initial state when the user has no saved preference. Default: `false`. */
  defaultEnabled?: boolean;
  /** Keyboard shortcut that toggles the blueprint, e.g. `"alt+b"`. Default: none. */
  shortcut?: string;
  /** Show each element's tag and size on hover while enabled. Default: `false`. */
  inspect?: boolean;
};
