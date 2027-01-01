# React Blueprint View

> _A lightweight visual wireframe/blueprint view for React apps._

**React Blueprint View** helps you instantly visualize the DOM structure of your React application — transforming your UI into a clean blueprint-style view for design inspection and debugging.

![React Blueprint View Screenshot](https://raw.githubusercontent.com/isaacprogi/react-blueprint-view/main/public/rb-screenshot.png)


### Installation

```bash

npm install react-blueprint-view



yarn add react-blueprint-view


pnpm add react-blueprint-view

```

## Usage


```tsx
import { BlueprintProvider } from "react-blueprint-view";

export default function App() {
  return (
    <BlueprintProvider showToggle={true}>
      <YourApp />
    </BlueprintProvider>
  );
}
```

Styles are included automatically, so there is no CSS file to import.

The blueprint never changes the size or position of your elements. What you see is your real layout.

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showToggle` | `boolean` | `true` | Show the floating toggle button. |
| `togglePosition` | `"top-left" \| "top-right" \| "bottom-left" \| "bottom-right"` | `"bottom-left"` | Corner the button sits in. |
| `defaultEnabled` | `boolean` | `false` | Initial state when there is no saved preference. |
| `shortcut` | `string` | none | Keyboard shortcut, such as `"alt+b"` or `"ctrl+shift+y"`. |
| `inspect` | `boolean` | `false` | Show an element's tag and size when you hover over it. |

The on/off state is remembered in `localStorage`.

### useBlueprint

Control the blueprint from your own components:

```tsx
import { useBlueprint } from "react-blueprint-view";

function CustomToggle() {
  const { enabled, toggle, setEnabled } = useBlueprint();
  return <button onClick={toggle}>{enabled ? "ON" : "OFF"}</button>;
}
```

### Ignoring elements

```jsx
<div data-rbv-ignore>
  This element keeps its normal appearance.
</div>
```

### Changing the colours

```css
:root {
  --bp-bg: #05162e;
  --bp-grid: rgba(59, 130, 246, 0.2);
  --bp-accent: #3b82f6;
  --bp-node-bg: rgba(5, 38, 90, 0.5);
  --bp-text-line: #2f68c5;
  --bp-control-bg: rgba(59, 130, 246, 0.2);
}
```

### Images

`<img>` and `<video>` content stays visible while the blueprint is active. SVGs and CSS background images are replaced by a crossed box.

### Local development

```bash
npm install
npm run dev   # demo page
npm test
```

## Contributing

Found a bug or want to add a feature? Contributions are welcome!

1. 🍴 Fork it
2. 🌟 Star it (pretty please?)
3. 🔧 Fix it
4. 📤 PR it
5. 🎉 Celebrate!

Please ensure your code follows the existing style and includes clear commit messages.

---

## License

This project is licensed under the **MIT License** – see the [LICENSE](LICENSE) file for details.

---

## Credits

“Built by Isaac Anasonye to analyze layouts and simplify debugging of messy designs.”

---

<div align="center">

**Debugged a layout with React Blueprint?**

[⭐ Star on GitHub](https://github.com/Isaacprogi/react-blueprint-view) |
[📢 Share on Twitter](https://twitter.com/intent/tweet?text=Check%20out%20ReactBlueprintView!) |
[💬 Join the Discussion](https://github.com/Isaacprogi/react-blueprint-view/discussions) |
[🔗 Connect on LinkedIn](https://www.linkedin.com/in/isaacanasonye)

</div>
