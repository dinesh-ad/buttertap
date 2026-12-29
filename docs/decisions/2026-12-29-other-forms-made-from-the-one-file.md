# Other forms of a design, made from its one file

Date: 2026-12-29
Status: accepted. Replaces [No version per framework](2026-12-28-no-version-per-framework.md)

## Context

People copy a design to use it at once and change its colours. Most of them build with React and TypeScript, many with
Astro, and many React projects have shadcn/ui, whose
[command line](https://ui.shadcn.com/docs/registry) adds a component from any address. Moving the HTML by hand meant a
second file, a file of types and changed attributes, each time. The reason against more forms was that somebody has to
keep them equal.

## Decision

- The HTML file stays the only source of a design. Nobody writes or changes another form.
- The build makes three more from it: a React component in TypeScript, an Astro component, and an item for shadcn that
  holds the React component. `gallery/lib/forms.ts` does it, in about a hundred lines.
- Those lines are our own. The converters we found were either without an update for years or lost the layout of the
  code, and here the code is what people come for.
- `pnpm test` checks every React file with TypeScript's strictest settings.
- There is no form with Tailwind classes. The movement of these designs is in `@property`, `:has()` and keyframes, which
  would become long classes in brackets, harder to read and to change than the CSS. The designs work beside Tailwind.

## Consequences

- A new design has all four forms without any work.
- The script of a design must also pass as TypeScript, and its markup as JSX. The test says where it does not.
- The address of an item for shadcn is a promise: a design that is renamed breaks the command for whoever kept it.
