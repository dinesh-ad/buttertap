# UI designs

A small collection of interface designs, live and side by side in the
[gallery](https://dinesh-ad.github.io/ui-designs/). Each one is a single HTML file with its style and script inside:
look at it, copy the code, and change it by hand. There is nothing to install.

[![CI](https://github.com/dinesh-ad/ui-designs/actions/workflows/ci.yml/badge.svg)](https://github.com/dinesh-ad/ui-designs/actions/workflows/ci.yml)
[![Publish](https://github.com/dinesh-ad/ui-designs/actions/workflows/publish.yml/badge.svg)](https://github.com/dinesh-ad/ui-designs/actions/workflows/publish.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/dinesh-ad/ui-designs/badge)](https://scorecard.dev/viewer/?uri=github.com/dinesh-ad/ui-designs)

```mermaid
flowchart LR
  design["A design<br>one HTML file"] --> test["The test<br>opens every design"] --> gallery["The gallery<br>shows them side by side"]
  gallery -->|copy by hand| project["Your project"]
```

**On your computer:** open any file in [`designs/`](designs) with a double click. For the gallery, with Node 24: run
`corepack pnpm start`, then open http://localhost:4173.

- [Use a design in a project](docs/use-a-design.md), with Astro or React
- [Add a design](CONTRIBUTING.md), or send an [idea](https://github.com/dinesh-ad/ui-designs/issues/new/choose)
- [Why things are as they are](docs/decisions)

## Licence

[MIT](LICENSE). **When you copy a design, keep the comment at its top:** it holds the copyright and licence notice, which
the licence asks you to keep. The tab bars' icons are from [Lucide](https://github.com/lucide-icons/lucide), under
[ISC](LICENSES/ISC.txt). A few check scripts are copied from other projects; [REUSE.toml](REUSE.toml) names their licences.
