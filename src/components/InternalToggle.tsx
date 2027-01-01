import type { TogglePosition } from "../../utils/type";

export type Props = {
  enabled: boolean;
  toggle: () => void;
  position: TogglePosition;
};

export function InternalToggle({ enabled, toggle, position }: Props) {
  const [vertical, horizontal] = position.split("-");

  return (
    <button
      type="button"
      data-rbv-ignore
      onClick={toggle}
      aria-label="Toggle Blueprint Mode"
      aria-pressed={enabled}
      style={{
        position: "fixed",
        [vertical]: "16px",
        [horizontal]: "16px",
        zIndex: 999999,
        padding: "10px 12px",
        borderRadius: "10px",
        border: "1px solid rgba(59,130,246,0.6)",
        background: enabled
          ? "rgba(59,130,246,0.9)"
          : "rgba(59,130,246,0.15)",
        color: enabled ? "#fff" : "#2563eb",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
        backdropFilter: "blur(6px)",
      }}
    >
      {enabled ? "Blueprint ON" : "Blueprint"}
    </button>
  );
}
