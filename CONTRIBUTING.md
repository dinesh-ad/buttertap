# Contributing to ButterTap

The rules for every repository are in
[engineering-practices](https://github.com/Vercroft/engineering-practices/blob/main/STANDARD.md); this file adds only
what is specific here. Pull requests come from collaborators only; ideas are welcome as
[issues](https://github.com/dinesh-ad/buttertap/issues/new/choose).

## Add a design

1. Make one file, `designs/<kind>/<name>.html`, with its style and script inside and nothing loaded from elsewhere.
   Use lowercase words with hyphens. The name says what is special about the design, never a number.
2. Put the comment below after the `<title>`.
3. Run `corepack pnpm start` and look at the design at http://localhost:4173, on a narrow window too.
4. Run `corepack pnpm run check` and `corepack pnpm test`. The design needs no test of its own.
5. Go through "What the test cannot judge", then commit.

A kind that is higher than the gallery's 15rem gets its own height in `gallery/site/gallery.css`, as `panel` has.

An idea may come from anywhere. The code, pictures, logos and text are our own, or have a licence that allows the use;
the comment then names the holder and the licence too, and its text goes into `LICENSES/`.

Before a merge, two questions: **is it really different from the others, and would you use it?**

### The comment at the top

<!-- REUSE-IgnoreStart -->
```html
<!--
Name: Liquid glass
Description: One or two sentences on what is special about it.
Tags: glass, sliding
Schemes: light, dark
Inspiration: where the idea comes from, or: none
SPDX-FileCopyrightText: 2026 Dinesh Allimuthu <https://github.com/dinesh-ad/buttertap>
SPDX-License-Identifier: MIT
-->
```
<!-- REUSE-IgnoreEnd -->

It is the first comment in the file. Every line is needed, once, and no other line is allowed; only
`SPDX-FileCopyrightText` may stand several times, once for each holder. `Schemes` is `light`, `dark` or `light, dark`. The
kind and the address come from the file's place, so the comment does not repeat them.

### So that it can move into a project

`<name>` is the file's name. The test checks the rules marked with a star.

| Rule | Why |
|---|---|
| `<style data-preview>` holds only the page behind the design, and one other `<style>` holds the design * | The first stays here, the second is copied |
| Every selector in the design's style begins with `.<name>`, and every class inside with `<name>-` * | A project often has its own `.copy` or `.dot`, and its own look for `*` and `body` |
| `@property` names begin with `--<name>-`, `@keyframes` names with `<name>` * | Both count for the whole page |
| The root has its own font, text colour and `width: fit-content` | It takes nothing from the page, and does not stretch across it |
| The main colours stand first in the root's rule: `--text`, `--soft` (quieter words), `--bar`, `--edge`, `--shadow`, `--accent-from`, `--accent`, `--accent-to`, `--mark`, `--on-accent` and, for the magnifier, `--lens`, each only where it is used | Fitting it to a project takes minutes |
| The script is one function, `start(root)`, which returns a function that stops everything it started; the last line calls it for every element with the class | Two on one page both work, and React starts, stops and starts again |
| `aria-current` says which tab or row is chosen, and the design follows it, also when none has it | A project sets it, for tabs from the page's address |
| Until the script has placed the mark, the chosen tab or row carries it itself, in plain CSS; `place()` then sets `data-placed`, and does nothing while the design has no size | The first picture is right too, on a slow connection, in a page made on a server and in a menu that is still closed |
| Nothing moves by itself when a design comes into sight or its menu opens *, or when its size changes | A browser gives a page out of sight no size, so a mark placed there would slide in later |
| Movement stands in `@media (prefers-reduced-motion: no-preference)`, and there is no `!important` | Whoever asks for less movement gets none, and a project can still change every rule |
| A picture is put inside the file and kept small, and no image file is committed for a design (the gallery and the README have their own); a file is at most 200 KB * | One file is the whole design, and git keeps every old version for ever |

### Colours

There are two pastel families. All designs of one kind use the same one, so that people compare the designs and not the
colours: `tab-bar` uses Sky, `panel` uses Meadow. If the colour is the idea of a design, it keeps its own.

| Name | Sky | Meadow |
|---|---|---|
| `--text` | `light-dark(#14253a, #fff)` | `light-dark(#14302a, #fff)` |
| `--soft` | not used yet | `light-dark(#2b463e, #dbeae4)` |
| `--bar` | `light-dark(#ffffffb3, #1b2f47cc)` | `light-dark(#ffffffb3, #1b3b38cc)` |
| `--edge` | `light-dark(#ffffffe6, #ffffff38)` | `light-dark(#ffffffe6, #ffffff38)` |
| `--shadow` | `light-dark(#14253a59, #000a)` | `light-dark(#14302a59, #000a)` |
| `--lens` | `light-dark(#bfe2ff, #29567f)` | `light-dark(#c4f0d3, #1f5f52)` |
| `--accent-from` | `#8eeccd` (mint) | `#fbe694` (butter) |
| `--accent` | `#8fd0ff` (sky) | `#9fe6b8` (mint) |
| `--accent-to` | `#c0bbff` (lilac) | `#8adfe6` (aqua) |
| `--mark` | `light-dark(#2272ab, #8fd0ff)` | `light-dark(#1b7a58, #9fe6b8)` |
| `--on-accent` | `#14253a` | `#14302a` |
| page behind | `light-dark(#eaf4fd, #0f1c2c)` | `light-dark(#eefaf3, #0e2322)` |

A design may make its own `--bar` denser, as `notch-dock` and the panels do: small words stand on them.

- Dark words stand on a pastel, never white ones.
- A thin mark on a light page uses `--mark`, because a pastel on white is too pale (WCAG 1.4.11 asks for 3:1).
- A design with both schemes writes its colours with `light-dark()` on the root. Its preview style sets
  `color-scheme: light`, and `dark` inside `@media (prefers-color-scheme: dark)`, because `light-dark()` in a frame has an
  open fault in Safari (WebKit bug 316680). The gallery's switch then changes it.

### What the test cannot judge

The test loads a design and presses nothing, so an error that comes only after a click is not seen. axe, which it uses
for accessibility, cannot judge these either. Look at them yourself:

- words over glass or a picture: can they be read everywhere?
- dark and light: is it good in both?
- the keyboard: does Tab go through it in a sensible order, and is the focus always visible?
- reduced movement: with that setting on, does it stay calm and still work?
- before the script: with JavaScript switched off, can every word that is meant to show be read, and is only the chosen
  tab or row marked?
- movement: does one thing travel, start gently and settle, and does nothing jump or swell? Slow it down in the browser's
  animation tools and look.
- two on one page: do both work, each for itself?
- start, stop and start again: is nothing there twice?

## Commands

| To | Run |
|---|---|
| Install the tools | `uv sync --locked` and `corepack pnpm install --frozen-lockfile` |
| Install the git hooks | `uv run --locked pre-commit install` |
| Build and see the gallery | `corepack pnpm start`, then open http://localhost:4173 |
| Test every design and the gallery | `corepack pnpm test` (needs Chrome; `CHROME` names another) |
| The same in another browser, if Playwright's is installed | `BROWSER=firefox corepack pnpm test`, or `webkit` |
| Lint everything, and format the gallery and the tests | `corepack pnpm exec biome check --write .` |
| Run the Python tests | `uv run --locked pytest` |
| Run every check of a commit | `uv run --locked pre-commit run --all-files` |
| Run the checks of a push | `uv run --locked pre-commit run --hook-stage pre-push --all-files` |

The hooks need `uv`, `gitleaks` and `lychee` on PATH, libmagic for `reuse`, and Node 24 with corepack.

**Private names.** The hooks refuse the name of private work in a file, a path or a commit message, and in the whole
history before a push. They read `~/.config/buttertap/private-names.txt`, one name per line, which each maintainer
keeps on their own computer; without it every commit is refused. The check prints where a name stands, never the name.
CI does not have the list.

## CI and publishing

The checks to pass are `Gate summary`, `Secret scan / Full history`, `Local links`, `dependency-age`, `Analyze (actions)`
and `Analyze (javascript-typescript)`. The commit policy, in `Repository checks`, reads the repository variable
`ALLOWED_COMMIT_IDENTITIES`. Firefox and WebKit run every Monday and by hand (`Other browsers weekly`), and block nothing.

What is set on GitHub, and what must never cost money, is in
[docs/repository-settings.md](docs/repository-settings.md).

A merge to `main` publishes the gallery and the designs to https://dinesh-ad.github.io/buttertap/ through the
protected environment `github-pages`. Every published file has build provenance and an SBOM attestation:
`gh attestation verify <file> --repo dinesh-ad/buttertap`.

The scripts in `.github/scripts/` that `tests/test_vendored.py` lists are copied byte for byte: change them where they come
from, not here.
