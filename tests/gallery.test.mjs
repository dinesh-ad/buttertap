// The gallery, built as it is published, with one more design from tests/fixtures/designs: it has two schemes, which no
// test may take for granted in designs/.
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { build } from "../gallery/build.mjs";
import { serve } from "../gallery/serve.mjs";
import { AT_ONCE, BROWSER, DESKTOP, launch, lines, PHONE, TAGS } from "./browser.mjs";

const FOLDERS = ["../designs", "fixtures/designs"].map((name) =>
  fileURLToPath(new URL(name, import.meta.url)),
);
// The files themselves, "kind/name", read without the gallery's own code.
const FILES = FOLDERS.flatMap((folder) =>
  readdirSync(folder, { recursive: true })
    .filter((path) => path.endsWith(".html"))
    .map((path) => path.replace(/\.html$/, "")),
).sort();
const KINDS = [...new Set(FILES.map((file) => file.split("/")[0]))];
const TIMEOUT = { timeout: 30_000 };

let out;
let site;
let browser;

before(async () => {
  out = mkdtempSync(join(tmpdir(), "gallery-"));
  build(out, FOLDERS);
  site = await serve(out);
  browser = await launch();
});
after(async () => {
  await browser?.close();
  site?.server.close();
  if (out) rmSync(out, { recursive: true });
});

/** Open an address of the gallery in a context of its own, with the first frame loaded, and use the page. */
async function open(address, options, use) {
  const context = await browser.newContext({ viewport: DESKTOP, ...options });
  try {
    const page = await context.newPage();
    await page.goto(`${site.origin}/#${address}`);
    await page.locator(".stage.ready").first().waitFor();
    return await use(page, context);
  } finally {
    await context.close();
  }
}

const sandboxes = (page) =>
  page.locator("iframe").evaluateAll((frames) => frames.map((f) => f.getAttribute("sandbox")));

describe("the gallery", { concurrency: AT_ONCE }, () => {
  test("the list matches the files", TIMEOUT, async () => {
    const listed = [];
    for (const kind of KINDS) {
      await open(kind, {}, async (page) => {
        const links = page.getByRole("link", { name: "Open full size" });
        listed.push(...(await links.evaluateAll((all) => all.map((a) => a.hash.slice(1)))));
      });
    }
    assert.deepEqual(listed.sort(), FILES);
  });

  for (const file of FILES) {
    test(`${file} opens at an address of its own, in the sandbox`, TIMEOUT, () =>
      open(file, {}, async (page) => {
        const [frame, ...more] = page.frames().slice(1);
        assert.equal(more.length, 0);
        assert.equal(frame.url(), `${site.origin}/designs/${file}.html`);
        assert.equal(await frame.title(), await page.locator("h1").textContent());
        assert.deepEqual(await sandboxes(page), ["allow-scripts"]);
      }),
    );
  }

  test("every small frame has the same sandbox", TIMEOUT, async () => {
    for (const kind of KINDS) {
      const found = await open(kind, {}, sandboxes);
      assert.notEqual(found.length, 0);
      assert.deepEqual([...new Set(found)], ["allow-scripts"]);
    }
  });

  // Playwright's colorScheme reaches into the frames and would hide the switch: null leaves them alone.
  test("the scheme switch changes a design", TIMEOUT, () =>
    open("card/two-schemes", { colorScheme: null }, async (page) => {
      for (const [scheme, colours] of [
        ["Dark", ["rgb(0, 0, 0)", "rgb(240, 240, 240)"]],
        ["Light", ["rgb(255, 255, 255)", "rgb(20, 20, 20)"]],
        ["Dark", ["rgb(0, 0, 0)", "rgb(240, 240, 240)"]],
      ]) {
        const sky = { name: "Dark", checked: scheme === "Light" }; // before the press
        await page.getByRole("switch", sky).click();
        // The frame gets its new scheme a moment after the page, or is loaded again.
        await page.locator(".stage.ready").waitFor();
        await page.frames()[1].waitForFunction(([ground, ink]) => {
          const { backgroundColor, color } = getComputedStyle(document.body);
          return backgroundColor === ground && color === ink;
        }, colours);
      }
    }),
  );

  test("Copy gives the exact text of each file", { timeout: 60_000 }, async () => {
    for (const file of FILES) {
      await open(file, {}, async (page, context) => {
        // Only Chrome knows these permissions; elsewhere the text is pasted into a field.
        if (BROWSER === "chrome")
          await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.getByRole("button", { name: "Copy code" }).click();
        await page.getByRole("button", { name: "Copied", exact: true }).waitFor();
        let copied;
        if (BROWSER === "chrome") {
          copied = await page.evaluate(() => navigator.clipboard.readText());
        } else {
          await page.evaluate(() => {
            const field = document.body.appendChild(document.createElement("textarea"));
            field.focus();
          });
          await page.keyboard.press("ControlOrMeta+V");
          copied = await page.locator("textarea").inputValue();
        }
        assert.equal(copied, readFileSync(join(out, "designs", `${file}.html`), "utf8"));
      });
    }
  });

  test("the Tab key goes through a card in its order, the frame last", TIMEOUT, () =>
    open("tab-bar", {}, async (page) => {
      const card = page.locator(".designs > li").first();
      await card.locator("h2").focus();
      for (const part of [
        card.getByRole("link", { name: "Open full size" }),
        card.getByRole("button", { name: "Copy code" }),
        card.getByRole("link", { name: "Skip preview" }),
        card.locator("iframe"),
      ]) {
        await page.keyboard.press("Tab");
        assert.ok(
          await part.evaluate((element) => element === document.activeElement),
          `the focus is not on ${part}`,
        );
      }
    }),
  );

  // Not in axe's legacy mode, which does not look into the frames, nor at how the page holds them.
  for (const address of ["tab-bar", "tab-bar/liquid-glass"]) {
    for (const colorScheme of ["light", "dark"]) {
      for (const viewport of [PHONE, DESKTOP]) {
        test(`axe on #${address}, ${colorScheme}, ${viewport.width} px`, TIMEOUT, () =>
          open(address, { colorScheme, viewport }, async (page) => {
            const found = await new AxeBuilder({ page }).withTags(TAGS).analyze();
            assert.deepEqual(lines(found), []);
          }),
        );
      }
    }
  }
});
