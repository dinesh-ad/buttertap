<a href="https://dinesh-ad.github.io/ui-designs/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.svg">
    <img src="docs/images/banner-light.svg" alt="UI designs. Look. Copy. Make it yours." width="100%">
  </picture>
</a>

<p align="center">
  Small, polished interface designs. Each one is a single HTML file, in dark and light, with nothing to install.
</p>

<p align="center">
  <a href="https://dinesh-ad.github.io/ui-designs/"><b>Open the gallery</b></a>
  &nbsp;·&nbsp; <a href="docs/use-a-design.md">Use one in Astro or React</a>
  &nbsp;·&nbsp; <a href="https://github.com/dinesh-ad/ui-designs/issues/new/choose">Send an idea</a>
</p>

<p align="center">
  <a href="https://github.com/dinesh-ad/ui-designs/actions/workflows/ci.yml"><img src="https://github.com/dinesh-ad/ui-designs/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/dinesh-ad/ui-designs/actions/workflows/publish.yml"><img src="https://github.com/dinesh-ad/ui-designs/actions/workflows/publish.yml/badge.svg" alt="Publish"></a>
  <a href="https://scorecard.dev/viewer/?uri=github.com/dinesh-ad/ui-designs"><img src="https://api.scorecard.dev/projects/github.com/dinesh-ad/ui-designs/badge" alt="OpenSSF Scorecard"></a>
</p>

```mermaid
flowchart LR
  design(["A design<br>one HTML file"]) --> test(["The test<br>opens every design"]) --> gallery(["The gallery<br>side by side"]) -->|copy by hand| project(["Your project"])
  classDef mint fill:#8eeccd,stroke:#8eeccd,color:#14253a
  classDef sky fill:#8fd0ff,stroke:#8fd0ff,color:#14253a
  classDef lilac fill:#c0bbff,stroke:#c0bbff,color:#14253a
  class design mint
  class test,gallery sky
  class project lilac
```

**On your computer:** open any file in [`designs/`](designs) with a double click. For the gallery, with Node 24: run
`corepack pnpm start`, then open http://localhost:4173. To add a design, read [CONTRIBUTING.md](CONTRIBUTING.md); the
reasons behind this repository are in [docs/decisions](docs/decisions).

## Licence and credit

Free for any project, commercial ones too, under the [MIT licence](LICENSE). It asks one thing: **keep the comment at the top of
a design**, which names the author and the licence. The icons in the designs are from
[Lucide](https://github.com/lucide-icons/lucide), under [ISC](LICENSES/ISC.txt), and [REUSE.toml](REUSE.toml) names the
licences of the few copied scripts.

A credit that people can see is not required, but it is very welcome:

```md
Design from [UI designs](https://dinesh-ad.github.io/ui-designs/) by Dinesh Allimuthu
```
