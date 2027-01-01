import { IGNORE_SELECTOR } from "./blueprint";

const round = (n: number) => Math.round(n * 10) / 10;

/** Outlines the hovered element and labels it with its tag and size. */
export function startInspector(): () => void {
  const box = document.createElement("div");
  box.setAttribute("data-rbv-ignore", "");
  box.setAttribute("aria-hidden", "true");
  box.style.cssText =
    "position:fixed;display:none;box-sizing:border-box;pointer-events:none;" +
    "z-index:2147483646;border:2px solid #facc15;";

  const label = document.createElement("div");
  label.style.cssText =
    "position:fixed;padding:2px 6px;background:#facc15;color:#111;" +
    "font:600 11px/16px ui-monospace,monospace;white-space:nowrap;";
  box.appendChild(label);
  document.body.appendChild(box);

  const hide = () => {
    box.style.display = "none";
  };

  const onPointerOver = (event: PointerEvent) => {
    const el = event.target;
    if (
      !(el instanceof Element) ||
      el === document.body ||
      el === document.documentElement ||
      el.closest(IGNORE_SELECTOR)
    ) {
      hide();
      return;
    }

    const rect = el.getBoundingClientRect();
    const name =
      el.tagName.toLowerCase() +
      (el.id ? `#${el.id}` : "") +
      Array.from(el.classList, (c) => `.${c}`).slice(0, 2).join("");
    label.textContent = `${name}  ${round(rect.width)} × ${round(rect.height)}`;

    box.style.display = "block";
    box.style.left = `${rect.left}px`;
    box.style.top = `${rect.top}px`;
    box.style.width = `${rect.width}px`;
    box.style.height = `${rect.height}px`;

    // Sit above the element, or just inside it when there is no room, and
    // stay within the viewport horizontally.
    const maxLeft = window.innerWidth - label.offsetWidth;
    label.style.left = `${Math.max(0, Math.min(rect.left, maxLeft))}px`;
    label.style.top = `${Math.max(0, rect.top - 20)}px`;
  };

  document.addEventListener("pointerover", onPointerOver);
  document.documentElement.addEventListener("pointerleave", hide);
  window.addEventListener("scroll", hide, true);

  return () => {
    document.removeEventListener("pointerover", onPointerOver);
    document.documentElement.removeEventListener("pointerleave", hide);
    window.removeEventListener("scroll", hide, true);
    box.remove();
  };
}
