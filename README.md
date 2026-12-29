<a href="https://dinesh-ad.github.io/buttertap/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.svg">
    <img src="docs/images/banner-light.svg" alt="ButterTap. Little interactions. Silky smooth." width="100%">
  </picture>
</a>

<p align="center">
  Small, polished interface designs, in dark and light.<br>
  Try one, then copy it as React with TypeScript, Astro, shadcn or plain HTML.
</p>

<p align="center">
  <a href="https://dinesh-ad.github.io/buttertap/"><b>Open the gallery</b></a>
  &nbsp;·&nbsp; <a href="docs/use-a-design.md">Use one in your project</a>
  &nbsp;·&nbsp; <a href="https://github.com/dinesh-ad/buttertap/issues/new/choose">Send an idea</a>
</p>

<p align="center">
  <a href="https://github.com/dinesh-ad/buttertap/actions/workflows/ci.yml"><img src="https://github.com/dinesh-ad/buttertap/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/dinesh-ad/buttertap/actions/workflows/publish.yml"><img src="https://github.com/dinesh-ad/buttertap/actions/workflows/publish.yml/badge.svg" alt="Publish"></a>
  <a href="https://scorecard.dev/viewer/?uri=github.com/dinesh-ad/buttertap"><img src="https://api.scorecard.dev/projects/github.com/dinesh-ad/buttertap/badge" alt="OpenSSF Scorecard"></a>
</p>

```mermaid
flowchart LR
  design(["A design<br>one HTML file"]) --> forms(["The build makes<br>React, Astro, shadcn"]) --> gallery(["The gallery<br>try and copy"]) --> project(["Your project"])
  classDef mint fill:#8eeccd,stroke:#8eeccd,color:#14253a
  classDef sky fill:#8fd0ff,stroke:#8fd0ff,color:#14253a
  classDef lilac fill:#c0bbff,stroke:#c0bbff,color:#14253a
  class design mint
  class forms,gallery sky
  class project lilac
```

**With shadcn/ui**, one command adds a design to your project:

```sh
npx shadcn@latest add https://dinesh-ad.github.io/buttertap/designs/tab-bar/liquid-glass.json
```

**In every other project**, press Copy in the gallery and paste one file. There is nothing to install. Drag the slider
"Colour" first, and the copied code has your colour; for an exact one, change the lines under "Your colours" in the file.

**On your computer:** open any file in [`designs/`](designs) with a double click. For the gallery, with Node 24: run
`corepack pnpm install`, then `corepack pnpm start`, and open http://localhost:4321/buttertap/. To add a design, read
[CONTRIBUTING.md](CONTRIBUTING.md); the reasons behind this repository are in [docs/decisions](docs/decisions).

## Licence and credit

Free for any project, commercial ones too, under the [MIT licence](LICENSE). It asks one thing: **keep the comment at the top of
a design**, which names the author and the licence. The icons in the designs and the gallery are from
[Lucide](https://github.com/lucide-icons/lucide), under [ISC](LICENSES/ISC.txt), and [REUSE.toml](REUSE.toml) names the
licences of the few copied scripts.

A credit that people can see is not required, but it is very welcome:

```md
Design from [ButterTap](https://dinesh-ad.github.io/buttertap/) by Dinesh Allimuthu
```
