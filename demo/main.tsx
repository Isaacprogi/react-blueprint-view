import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { BlueprintProvider, useBlueprint } from "../src";
import "./demo.css";

const PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="140"><rect width="240" height="140" fill="#f59e0b"/><circle cx="120" cy="70" r="40" fill="#fff"/></svg>'
  );

function HookToggle() {
  const { enabled, toggle } = useBlueprint();
  return <button onClick={toggle}>Hook: {enabled ? "on" : "off"}</button>;
}

function Demo() {
  const [items, setItems] = useState(["First item"]);
  const [active, setActive] = useState(false);

  return (
    <>
      <header className="bar">
        <strong>Demo</strong>
        <svg width="24" height="24" viewBox="0 0 24 24">
          <path d="M12 2l10 20H2z" fill="currentColor" />
        </svg>
        <HookToggle />
      </header>

      <main>
        <h1>Layout that must not move</h1>
        <p>
          A paragraph with a <a href="#link">link</a> and enough text to wrap on
          to several lines, so that you can see one bar being drawn for every
          line of text at the width the text really has, and not a single
          generic bar stretched across the whole paragraph regardless of it.
        </p>

        <section className="cards">
          <div className="card">
            <span className="badge">New</span>
            <img src={PHOTO} alt="Sample" />
          </div>
          <div className="card hero" style={{ backgroundImage: `url("${PHOTO}")` }} />
          <div className="card scroll">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i}>Scroll row {i + 1}</div>
            ))}
          </div>
        </section>

        <form onSubmit={(e) => e.preventDefault()}>
          <input placeholder="Placeholder" />
          <input defaultValue="Some value" />
          <select>
            <option>Option one</option>
          </select>
          <input type="checkbox" defaultChecked />
          <input type="radio" defaultChecked />
          <input type="range" />
          <input type="file" />
          <textarea defaultValue="Notes" />
        </form>

        <button id="add" onClick={() => setItems([...items, "Added item"])}>
          Add item
        </button>
        <button
          id="restyle"
          className={active ? "active" : ""}
          onClick={() => setActive(!active)}
        >
          Change my class
        </button>
        <ul>
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>

        <div data-rbv-ignore className="ignored">
          Ignored: <b>always looks normal</b>
        </div>
      </main>

      <div className="fixed">Fixed</div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BlueprintProvider shortcut="alt+b" inspect>
      <Demo />
    </BlueprintProvider>
  </StrictMode>
);
