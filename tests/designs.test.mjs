// One test over every file in designs/, so a new design needs no new test. Each design is served with the sandbox that
// the gallery's frames have, so what fails there fails here. It is loaded and left alone: a fault that comes only after
// a click is not seen (CONTRIBUTING.md).
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { readDesigns } from "../gallery/designs.mjs";
import { serve } from "../gallery/serve.mjs";
import { AT_ONCE, DESKTOP, launch, lines, PHONE, TAGS } from "./browser.mjs";

const FOLDER = fileURLToPath(new URL("../designs", import.meta.url));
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
