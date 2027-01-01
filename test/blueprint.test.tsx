import { act, StrictMode, type ReactNode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

type Lib = typeof import("../src");
let lib: Lib;
let host: HTMLElement;
let root: Root | undefined;

const html = document.documentElement;
const isOn = () => html.hasAttribute("data-rbv-active");
const tags = (selector: string) =>
  document.querySelector(selector)?.getAttribute("data-rbv");
const toggleButton = () =>
  document.querySelector<HTMLButtonElement>('[aria-label="Toggle Blueprint Mode"]');

async function render(ui: ReactNode) {
  await act(async () => {
    root ??= createRoot(host);
    root.render(<StrictMode>{ui}</StrictMode>);
  });
}
const click = (el: HTMLElement | null) => act(async () => el!.click());

beforeEach(async () => {
  (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  vi.resetModules(); // The store is module state, so each test gets its own.
  lib = await import("../src");
  host = document.body.appendChild(document.createElement("div"));
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
  vi.restoreAllMocks();
});

test("toggles on and off, and leaves nothing behind", async () => {
  await render(<lib.BlueprintProvider><p>Hi</p></lib.BlueprintProvider>);
  const before = document.documentElement.outerHTML;
  expect(isOn()).toBe(false);

  await click(toggleButton());
  expect(isOn()).toBe(true);
  expect(tags("p")).toBe("node text");
  expect(document.querySelector("style[data-rbv-style]")!.textContent).toContain("line-through");
  expect(localStorage.getItem("rbv-enabled")).toBe("true");

  await click(toggleButton());
  expect(document.querySelectorAll("[data-rbv]")).toHaveLength(0);
  expect(document.documentElement.outerHTML).toBe(before);
});

test("cleans up when unmounted while enabled", async () => {
  await render(<lib.BlueprintProvider defaultEnabled><p>Hi</p></lib.BlueprintProvider>);
  expect(isOn()).toBe(true);
  await act(async () => root!.unmount());
  root = undefined;
  expect(isOn()).toBe(false);
  expect(document.querySelectorAll("[data-rbv], style[data-rbv-style]")).toHaveLength(0);
});

test("detects svgs and background images, and skips ignored subtrees", async () => {
  await render(
    <lib.BlueprintProvider defaultEnabled>
      <svg><path /></svg>
      <div id="bg" style={{ backgroundImage: 'url("a.png")' }} />
      <section data-rbv-ignore><i>skip</i></section>
    </lib.BlueprintProvider>
  );
  expect(tags("svg")).toBe("node media");
  expect(tags("path")).toBeNull();
  expect(tags("#bg")).toBe("node media");
  expect(tags("section")).toBeNull();
  expect(tags("i")).toBeNull();
});

test("keeps up with class changes, new elements and new text", async () => {
  const App = ({ step }: { step: number }) => (
    <lib.BlueprintProvider defaultEnabled>
      <div id="a" className={`step-${step}`}>{step > 1 ? "text" : null}</div>
      {step > 1 && <ul><li>new</li></ul>}
    </lib.BlueprintProvider>
  );
  await render(<App step={1} />);
  expect(tags("#a")).toBe("node");
  await render(<App step={2} />);
  expect(tags("#a")).toBe("node text");
  expect(tags("li")).toBe("node text");
});

test("a saved preference wins over defaultEnabled", async () => {
  localStorage.setItem("rbv-enabled", "false");
  await render(<lib.BlueprintProvider defaultEnabled />);
  expect(isOn()).toBe(false);
});

test("works when localStorage is blocked", async () => {
  const blocked = () => { throw new Error("blocked"); };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
  await render(<lib.BlueprintProvider />);
  await click(toggleButton());
  expect(isOn()).toBe(true);
});

test("shortcut needs the exact modifiers and handles macOS alt characters", async () => {
  await render(<lib.BlueprintProvider shortcut="alt+b" showToggle={false} />);
  const press = (init: KeyboardEventInit) =>
    act(async () => { window.dispatchEvent(new KeyboardEvent("keydown", init)); });

  expect(toggleButton()).toBeNull();
  await press({ key: "b" });
  await press({ key: "b", altKey: true, ctrlKey: true });
  expect(isOn()).toBe(false);
  await press({ key: "∫", code: "KeyB", altKey: true });
  expect(isOn()).toBe(true);
});

test("hydrates a saved 'on' state without mismatch errors", async () => {
  const ui = <lib.BlueprintProvider><p>Hi</p></lib.BlueprintProvider>;
  host.innerHTML = renderToString(ui);
  localStorage.setItem("rbv-enabled", "true");
  const error = vi.spyOn(console, "error");
  await act(async () => { root = hydrateRoot(host, ui); });
  expect(error).not.toHaveBeenCalled();
  expect(isOn()).toBe(true);
  expect(toggleButton()).not.toBeNull();
});
