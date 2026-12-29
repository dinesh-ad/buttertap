# Use a design in a project

Choose a form in the [gallery](https://dinesh-ad.github.io/buttertap/) under "Copy as", then press the yellow button.

| Form | You get | For |
|---|---|---|
| [HTML](#html) | One file that opens with a double click | A plain page, or a look at the design by itself |
| [React](#react) | One `.tsx` file in strict TypeScript | React 19 or later: Vite, Next.js and others |
| [Astro](#astro) | One `.astro` component in strict TypeScript | Astro |
| [shadcn](#shadcn) | One command | A React project that has shadcn/ui |

All four are the same design. There is no package to install or to keep up to date: the code is yours to change.

## Make it yours

**Colours.** Drag the drop at "Colour" in the gallery: all designs turn to that colour, and what you copy has it, the shadcn
command too. For the exact colour of a brand, change the lines yourself: they stand first in the style, under
`Your colours: change these lines.` In `light-dark(#14253a, #fff)` the
first colour is for a light page and the second for a dark one.

**Words and icons.** Change them in the markup, and add or remove whole buttons.

**The chosen tab** is the one with `aria-current="page"`. In a real project it usually comes from the page's address: set
it there, and the design follows with its movement. On a page that belongs to no tab, give no tab `aria-current`. A panel's
chosen row has `aria-current="true"` and works the same way.

**Dark and light.** The page's `color-scheme` decides, not the device. A page that sets none gets the light one. A dark
project sets `color-scheme: dark` on `html`, or on the class of its own switch.

**The comment at the top must stay**, because the licence asks for it. A credit that people can see is
[welcome but not required](../README.md#licence-and-credit).

The buttons in Expand pill show their name only while they are chosen. Give every button of it an `aria-label`, so that
people who use a screen reader hear the name of each.

## HTML

The file is a whole page. To put the design into another page, take three parts and leave one.

| Part | |
|---|---|
| `<style>` without `data-preview` | Take it: the design's look |
| The markup in `<body>` | Take it |
| `<script type="module">` | Take it: the function `start`, and a last line that calls it |
| `<style data-preview>` | Leave it: it is only the page behind the design |

## React

Paste the code into a file such as `LiquidGlass.tsx`, and use it:

```tsx
import LiquidGlass from "./LiquidGlass";

export default function App() {
  return <LiquidGlass />;
}
```

The style is inside, and React puts it into the page once, however often the component is used. The file begins with
`"use client"`, which Next.js needs and others ignore. It needs React 19: in React 18 a `ref` cannot return the function
that stops the design.

## Astro

Paste the code into a file such as `LiquidGlass.astro`, and use it:

```astro
---
import LiquidGlass from "../components/LiquidGlass.astro";
---
<LiquidGlass />
```

It can stand on a page more than once, and it works with `<ClientRouter />`.

## shadcn

In a project that has [shadcn/ui](https://ui.shadcn.com/docs/installation), run the copied command:

```sh
npx shadcn@latest add https://dinesh-ad.github.io/buttertap/designs/tab-bar/liquid-glass.json
```

It puts the React file from above into the project's folder for components, usually as `components/ui/liquid-glass.tsx`.

**With Tailwind** the design keeps its own style. Every name in it begins with the name of the design, so neither changes
the other. To take a colour from your Tailwind theme, name it in the colour lines: `--accent: var(--color-sky-300);`.

## Tried with

On 2026-12-29: React 19.3.1 on Vite 8.4.6, in strict mode; Astro 7.5.4; Tailwind 4.3.5; the shadcn command line 4.24.1;
TypeScript 7.1.2 and, in Astro, 6.0.3, with the strictest settings.
