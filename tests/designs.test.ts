// One test over every file in designs/, so a new design needs no new test. Each design is opened with the sandbox that
// the gallery's frames have, so what fails there fails here. It is loaded and left alone: a fault that comes only after
// a click is not seen (CONTRIBUTING.md).
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { AxeBuilder } from "@axe-core/playwright";
import type { Browser, Page, ViewportSize } from "playwright-core";
import type { Design } from "../gallery/lib/designs.ts";
import { AT_ONCE, DESKTOP, launch, lines, PHONE, TAGS } from "./browser.ts";
import { designs } from "./folder.ts";

const LARGEST = 200_000; // bytes: git keeps every old version of a file for ever
const ADDRESS = "http://design.test/";
let browser: Browser;

before(async () => {
  browser = await launch();
});
after(() => browser?.close());

/** Open a design at an address of its own, in the sandbox. Every other request is refused, and named in `refused`. */
async function open(page: Page, { html }: Design, refused: string[] = []) {
  const headers = { "content-security-policy": "sandbox allow-scripts" };
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url === ADDRESS) return route.fulfill({ contentType: "text/html", headers, body: html });
    refused.push(`request: ${url}`);
    return route.abort();
  });
  await page.goto(ADDRESS, { waitUntil: "networkidle" });
}

/** The design's script errors, its requests to anything but itself, and what axe finds. */
async function check(design: Design, viewport: ViewportSize, colorScheme: "light" | "dark") {
  const context = await browser.newContext({ viewport, colorScheme });
  const found: string[] = [];
  try {
    const page = await context.newPage();
    page.on("pageerror", (error) => found.push(`script error: ${error.message}`));
    page.on("websocket", (socket) => found.push(`request: ${socket.url()}`));
    await open(page, design, found);
    // A design holds no frame, so axe can run in the page itself.
    const axe = new AxeBuilder({ page }).withTags(TAGS).setLegacyMode(true);
    return [...found, ...lines(await axe.analyze())];
  } finally {
    await context.close();
  }
}

/** What the design would leave behind or change in the page it is copied into. Runs in the browser. */
function strays(name: string) {
  const styles = [...document.querySelectorAll<HTMLStyleElement>("style:not([data-preview])")];
  const found =
    styles.length === 1 ? [] : [`it has ${styles.length} styles without data-preview, not 1`];
  const own = new RegExp(`^\\.${name}(?![\\w])`);
  // The commas between selectors, not those inside :is() and the like.
  const split = (selectors: string) => selectors.split(/,(?![^()]*(?:\([^()]*\)[^()]*)*\))/);
  const read = (rules: CSSRuleList, inside: boolean, mayMove: boolean) => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        const { transition, animation } = rule.style;
        const moves = /\d|var\(/.test(transition + animation); // a time, not "none" or "unset"
        if (moves && !mayMove) {
          found.push(
            `"${rule.selectorText}" moves outside @media (prefers-reduced-motion: no-preference)`,
          );
        }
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
      if (rule instanceof CSSGroupingRule || rule instanceof CSSStyleRule)
        read(
          rule.cssRules,
          inside || rule instanceof CSSStyleRule,
          mayMove || (rule instanceof CSSMediaRule && rule.conditionText.includes("no-preference")),
        );
    }
  };
  for (const { sheet } of styles) if (sheet) read(sheet.cssRules, false, false);
  for (const control of document.querySelectorAll("button, a")) {
    const flash = getComputedStyle(control).getPropertyValue("-webkit-tap-highlight-color");
    if (!flash || flash === "rgba(0, 0, 0, 0)") continue; // Firefox does not know it
    found.push(
      "a phone flashes a blue box over its buttons: -webkit-tap-highlight-color is missing",
    );
    break;
  }
  const code = [...document.scripts].map((script) => script.textContent).join();
  if (styles[0]?.textContent.includes(":active") && !code.includes('"touchstart"')) {
    found.push("an iPhone shows :active only where something listens to touchstart");
  }
  if (!styles[0]?.textContent.includes("{\n  /* Your colours: change these lines. */\n")) {
    found.push(
      "the line /* Your colours: change these lines. */ does not stand first in the root's rule",
    );
  }
  return found;
}

describe("each design can move into a project", { concurrency: AT_ONCE }, () => {
  for (const design of designs) {
    const { kind, name, title, html } = design;
    test(`${kind}/${name}`, { timeout: 30_000 }, async () => {
      const page = await browser.newPage();
      try {
        await open(page, design);
        const found = await page.evaluate(strays, name);
        if ((await page.title()) !== title) found.push(`its <title> is not its Name, "${title}"`);
        const size = Buffer.byteLength(html);
        if (size > LARGEST) found.push(`it is ${Math.ceil(size / 1000)} KB, over 200`);
        const rules = "The rules: CONTRIBUTING.md, So that it can move into a project";
        assert.equal(found.length, 0, [...found, rules].join("\n"));
      } finally {
        await page.close();
      }
    });
  }
});

/** What moves in the design two frames from now. Runs in the browser. */
async function moving() {
  const frame = () => new Promise(requestAnimationFrame);
  await frame();
  await frame();
  return document
    .getAnimations()
    .map((one) => (one instanceof CSSTransition ? one.transitionProperty : one.id));
}

// A frame out of sight and a closed menu have no size, so a script that measures there finds only zeros. And a mark that
// follows a new width at once must not take a change of colour for a movement of its own.
describe("each design stands still while nobody touches it", { concurrency: AT_ONCE }, () => {
  for (const design of designs) {
    test(`${design.kind}/${design.name}`, { timeout: 30_000 }, async () => {
      const page = await browser.newPage({ reducedMotion: "no-preference", viewport: DESKTOP });
      try {
        await page.addInitScript(() => {
          const closed = new CSSStyleSheet();
          closed.replaceSync("body { display: none }");
          document.adoptedStyleSheets = [closed];
        });
        await open(page, design);
        assert.equal(await page.locator("body").isVisible(), false);
        await page.evaluate(() => {
          document.adoptedStyleSheets = [];
        });
        assert.deepEqual(await page.evaluate(moving), [], "when it is shown late");
        await page.emulateMedia({ colorScheme: "dark" });
        await page.setViewportSize(PHONE);
        const places = (await page.evaluate(moving)).filter((name) => /^--|^width$/.test(name));
        assert.deepEqual(places, [], "when the width changes during a change of colour");
      } finally {
        await page.close();
      }
    });
  }
});

describe("each design in a browser", { concurrency: AT_ONCE }, () => {
  for (const design of designs) {
    for (const scheme of ["light", "dark"] as const) {
      if (design.only && design.only !== scheme) continue;
      for (const size of [PHONE, DESKTOP]) {
        const name = `${design.kind}/${design.name}, ${scheme}, ${size.width} px`;
        test(name, { timeout: 30_000 }, async () => {
          assert.deepEqual(await check(design, size, scheme), []);
        });
      }
    }
  }
});
