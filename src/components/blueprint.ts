import css from "../index.css?inline";

/**
 * Elements are tagged with a `data-rbv` attribute rather than classes, because
 * React overwrites `className` whenever a component changes it.
 */
const ATTR = "data-rbv";
const ACTIVE_ATTR = "data-rbv-active";
export const IGNORE_SELECTOR = "[data-rbv-ignore]";

const SKIPPED_TAGS = new Set([
  "script", "style", "link", "meta", "noscript", "template",
  "br", "wbr", "option", "optgroup",
]);
const CONTROL_TAGS = new Set(["button", "input", "select", "textarea", "a"]);
const TEXT_FIELD_TAGS = new Set(["input", "select", "textarea"]);

let styleEl: HTMLStyleElement | null = null;
let observer: MutationObserver | null = null;
let activeProviders = 0;

function hasDirectText(el: Element) {
  return Array.from(el.childNodes).some(
    (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
  );
}

function describe(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const tokens = ["node"];

  // Once tagged, our own styles hide the background image, so trust the old tag.
  const isMedia =
    tag === "svg" ||
    (el.hasAttribute(ATTR)
      ? el.getAttribute(ATTR)!.split(" ").includes("media")
      : getComputedStyle(el).backgroundImage.includes("url("));

  if (isMedia) tokens.push("media");
  if (CONTROL_TAGS.has(tag)) tokens.push("control");
  if (TEXT_FIELD_TAGS.has(tag) || hasDirectText(el)) tokens.push("text");

  return tokens.join(" ");
}

function collect(root: Element, into: Set<Element>) {
  if (root.closest(IGNORE_SELECTOR) || root.parentElement?.closest("svg")) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      const el = node as Element;
      // An svg is drawn as a single placeholder box.
      return el.matches(IGNORE_SELECTOR) || el.parentElement?.closest("svg")
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT;
    },
  });

  let node: Node | null = root;
  while (node) {
    const el = node as Element;
    if (el !== document.body && !SKIPPED_TAGS.has(el.tagName.toLowerCase())) {
      into.add(el);
    }
    node = walker.nextNode();
  }
}

/** Reads every element first and writes afterwards, to avoid style thrashing. */
function tag(elements: Set<Element>) {
  const updates = Array.from(elements, (el) => [el, describe(el)] as const);
  for (const [el, value] of updates) {
    if (el.getAttribute(ATTR) !== value) el.setAttribute(ATTR, value);
  }
}

function handleMutations(mutations: MutationRecord[]) {
  const elements = new Set<Element>();

  for (const { type, target, addedNodes } of mutations) {
    const parent = type === "characterData" ? target.parentElement : target;
    // The parent may have gained or lost its own text.
    if (
      parent instanceof Element &&
      parent.hasAttribute(ATTR) &&
      !parent.closest(IGNORE_SELECTOR)
    ) {
      elements.add(parent);
    }
    addedNodes.forEach((node) => {
      if (node instanceof Element && node.isConnected) collect(node, elements);
    });
  }

  tag(elements);
}

function start() {
  const elements = new Set<Element>();
  collect(document.body, elements);
  tag(elements);

  styleEl = document.createElement("style");
  styleEl.setAttribute("data-rbv-style", "");
  styleEl.textContent = css;
  document.head.appendChild(styleEl);
  document.documentElement.setAttribute(ACTIVE_ATTR, "");

  observer = new MutationObserver(handleMutations);
  observer.observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true,
  });
}

function stop() {
  observer?.disconnect();
  observer = null;
  styleEl?.remove();
  styleEl = null;
  document.documentElement.removeAttribute(ACTIVE_ATTR);
  document
    .querySelectorAll(`[${ATTR}]`)
    .forEach((el) => el.removeAttribute(ATTR));
}

/** Turns the blueprint on and returns a function that fully reverts it. */
export function activateBlueprint(): () => void {
  if (activeProviders++ === 0) start();
  return () => {
    if (--activeProviders === 0) stop();
  };
}
