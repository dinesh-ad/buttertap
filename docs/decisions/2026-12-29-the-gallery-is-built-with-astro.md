# The gallery is built with Astro and TypeScript

Date: 2026-12-29
Status: accepted

## Context

The first gallery was one page with a build script, a server, a router and lazy loading of its own, in plain JavaScript.
Every design had an address behind a `#`. Google Search
[generally does not support that](https://developers.google.com/search/docs/crawling-indexing/url-structure), so nobody
could find a design by searching. Each new feature would have added more code of that sort.

## Decision

- Astro builds the gallery: a page for every kind and every design, with its own title and description. It replaces the
  build script, the server and the router, and it sends no framework to the browser.
- What the browser has is used as it is: `loading="lazy"` for the previews, plain links, and `color-scheme`.
- Everything is TypeScript with Astro's strictest settings, but for `scheme.js`, which must run before the first
  picture. `astro check` and Biome run in `pnpm run check`.
- A part of the page that remembers something is a class: a custom element, as
  [Astro's guide](https://docs.astro.build/en/guides/client-side-scripts/) shows, or `Setting` for a choice that is kept.
  What only reads and returns is a function.

## Consequences

- The gallery needs Astro's updates. They come in the monthly update pull request. The designs need nothing.
- The publishing workflow installs the packages of the lockfile before it builds. That job can read the repository and
  nothing more; the jobs that sign and publish still run no code of it.
- An address with a `#` from before opens the first page, which shows every design.
