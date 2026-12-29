# No version per framework

Date: 2026-12-28
Status: replaced by [Other forms of a design, made from its one file](2026-12-29-other-forms-made-from-the-one-file.md)

## Context

The designs are copied into projects built with Astro, or with React and TypeScript. A version for each would save the
work of moving a design by hand. [React Bits](https://github.com/DavidHDev/react-bits) does this: every component comes in
JavaScript or TypeScript, with CSS or Tailwind, and its
[contributing guide](https://github.com/DavidHDev/react-bits/blob/main/CONTRIBUTING.md) asks that "each component change must
be updated in all 4 variants".

## Decision

One HTML file stays the only source of a design. It is written so that it moves easily: its own names, its own colours,
and a script that can be started and stopped. [Use a design in a project](../use-a-design.md) says how.

## Consequences

- A change is made once, and no two versions can drift apart.
- The repository needs no framework, so none has to be kept up to date here.
- Whoever takes a design into React changes a few attributes and adds a one-line file of types, each time.

Think again when moving a design by hand takes too long.
