// One test over every file in designs/, so a new design needs no new test. Each design is served with the sandbox that
// the gallery's frames have, so what fails there fails here. It is loaded and left alone: a fault that comes only after
// a click is not seen (CONTRIBUTING.md).
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { readDesigns } from "../gallery/designs.mjs";
import { serve } from "../gallery/serve.mjs";
import { AT_ONCE, DESKTOP, launch, lines, PHONE, TAGS } from "./browser.mjs";

const FOLDER = fileURLToPath(new URL("../designs", import.meta.url));
const LARGEST = 200_000; // bytes: git keeps every old version of a file for ever
const { designs, faults } = readDesigns(FOLDER);
let browser;
let site;

before(async () => {
  site = await serve(FOLDER, { headers: { "content-security-policy": "sandbox allow-scripts" } });
  browser = await launch();
});
after(async () => {
  await browser?.close();
  site?.server.close();
});

test("every file in designs/ is a design with a complete top comment", () => {
  assert.notEqual(designs.length, 0);
  assert.deepEqual(faults, []);
});

/** Load the design and return its script errors, its requests to anything but itself, and what axe finds. */
async function check(address, viewport, colorScheme) {
  const context = await browser.newContext({ viewport, colorScheme });
  const found = [];
  try {
    const page = await context.newPage();
    page.on("pageerror", (error) => found.push(`script error: ${error.message}`));
    page.on("websocket", (socket) => found.push(`request: ${socket.url()}`));
    await context.route(
      (url) => url.href !== address,
      (route) => {
        found.push(`request: ${route.request().url()}`);
        return route.abort();
      },
    );
    await page.goto(address, { waitUntil: "networkidle" });
    // A design holds no frame, so axe can run in the page itself.
    const axe = new AxeBuilder({ page }).withTags(TAGS).setLegacyMode(true);
    return [...found, ...lines(await axe.analyze())];
  } finally {
    await context.close();
  }
}

/** What the design would leave behind or change in the page it is copied into. Runs in the browser. */
function strays(name) {
  const styles = [...document.querySelectorAll("style:not([data-preview])")];
  const found =
    styles.length === 1 ? [] : [`it has ${styles.length} styles without data-preview, not 1`];
  const own = new RegExp(`^\\.${name}(?![\\w])`);
  // The commas between selectors, not those inside :is() and the like.
  const split = (selectors) => selectors.split(/,(?![^()]*(?:\([^()]*\)[^()]*)*\))/);
  const read = (rules, inside) => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        for (const selector of split(rule.selectorText).map((one) => one.trim())) {
          if (own.test(selector) || (inside && selector.startsWith("&"))) continue;
          found.push(`the selector "${selector}" does not begin with .${name}`);
        }
      } else if (rule instanceof CSSPropertyRule && !rule.name.startsWith(`--${name}-`)) {
        found.push(`the @property "${rule.name}" does not begin with --${name}-`);
      } else if (rule instanceof CSSKeyframesRule) {
        if (!rule.name.startsWith(name)) {
          found.push(`the @keyframes "${rule.name}" does not begin with ${name}`);
        }
        continue; // its own rules are steps, such as 50%
      }
      if (rule.cssRules) read(rule.cssRules, inside || rule instanceof CSSStyleRule);
    }
  };
  for (const { sheet } of styles) read(sheet.cssRules, false);
  return found;
}

describe("each design can move into a project", { concurrency: AT_ONCE }, () => {
  for (const { kind, name, title } of designs) {
    const path = `${kind}/${name}.html`;
    test(path, { timeout: 30_000 }, async () => {
      const page = await browser.newPage();
      try {
        await page.goto(`${site.origin}/${path}`);
        const found = await page.evaluate(strays, name);
        if ((await page.title()) !== title) found.push(`its <title> is not its Name, "${title}"`);
        const { size } = statSync(join(FOLDER, path));
        if (size > LARGEST) found.push(`it is ${Math.ceil(size / 1000)} KB, over 200`);
        assert.deepEqual(
          found.map((fault) => `${path}: ${fault}`),
          [],
        );
      } finally {
        await page.close();
      }
    });
  }
});

/** What moves by itself when the design is shown after its script has run, as in a menu that opens. Runs in the browser. */
async function movesWhenShown() {
  document.adoptedStyleSheets = [];
  const frame = () => new Promise(requestAnimationFrame);
  await frame();
  await frame();
  return document.getAnimations().map((one) => one.transitionProperty ?? one.animationName);
}

// A frame out of sight has no size, and neither has a closed menu: a script that measures there finds only zeros.
describe("each design stands still when it is shown late", { concurrency: AT_ONCE }, () => {
  for (const { kind, name } of designs) {
    test(`${kind}/${name}`, { timeout: 30_000 }, async () => {
      const page = await browser.newPage({ reducedMotion: "no-preference" });
      try {
        await page.addInitScript(() => {
          const closed = new CSSStyleSheet();
          closed.replaceSync("body { display: none }");
          document.adoptedStyleSheets = [closed];
        });
        await page.goto(`${site.origin}/${kind}/${name}.html`);
        assert.equal(await page.locator("body").isVisible(), false);
        assert.deepEqual(await page.evaluate(movesWhenShown), []);
      } finally {
        await page.close();
      }
    });
  }
});

describe("each design in a browser", { concurrency: AT_ONCE }, () => {
  for (const { kind, name, schemes } of designs) {
    for (const scheme of schemes) {
      for (const size of [PHONE, DESKTOP]) {
        test(`${kind}/${name}, ${scheme}, ${size.width} px`, { timeout: 30_000 }, async () => {
          assert.deepEqual(await check(`${site.origin}/${kind}/${name}.html`, size, scheme), []);
        });
      }
    }
  }
});
