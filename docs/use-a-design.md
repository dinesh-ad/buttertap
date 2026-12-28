# Use a design in a project

A design's file has three parts to take and one to leave.

| Part | |
|---|---|
| `<style>` without `data-preview` | Take it: the design's look. The main colours stand first |
| The markup in `<body>` | Take it |
| `<script>` | Take it: the function `start`, and a last line that calls it |
| `<style data-preview>` | Leave it: it is only the page behind the design |

The comment at the top must stay, because the licence asks for it; a credit that people can see is
[welcome but not required](../README.md#licence-and-credit). Leave a line too that says where the code comes from:
`From ui-designs, tab-bar/liquid-glass, 2026-12-28`.

**The chosen tab** is the one with `aria-current="page"`. In a real project it usually comes from the page's address: set
it there, and the design follows. On a page that belongs to no tab, give no tab `aria-current`.

## Dark and light

The page's `color-scheme` decides between dark and light, not the device. A page that sets none gets the light one. A dark
project sets `color-scheme: dark` on `html`, or on the class of its own switch.

## Astro

Paste the three parts into one component. It can stand on a page more than once.

With `<ClientRouter />` a component's script runs only once, so the design on the next page would be dead. Use this as the
last line of the script instead. The event also comes at the first load.

```js
document.addEventListener("astro:page-load", () => { for (const root of document.querySelectorAll(".liquid-glass")) start(root); });
```

## React with TypeScript

Put the style into `liquid-glass.css`. Put the script into `liquid-glass-start.ts`, with `export` before `function start` and
without its last line, because the component calls it. In the markup `class` becomes `className`, and `stroke-width`
becomes `strokeWidth`, as do its neighbours. Strict TypeScript then asks for a few types inside `start`.

```tsx
import { useEffect, useRef } from "react";
import "./liquid-glass.css";
import { start } from "./liquid-glass-start";

export function LiquidGlass() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => (root.current ? start(root.current) : undefined), []);
  return (
    <nav ref={root} className="liquid-glass" aria-label="Pages">
      {/* the markup of the design */}
    </nav>
  );
}
```

Keep the empty list at the end of the effect. When the address changes, set `aria-current` on the new tab: the design
follows with its movement, after Back too.

Tried on 2026-12-28 with Astro 7.5.1, and with React 19.3.1 in strict mode on Vite 8.3.7.
