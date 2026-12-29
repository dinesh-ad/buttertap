// The gallery as it is published: the files that `pnpm run build` wrote to dist/.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import { AxeBuilder } from "@axe-core/playwright";
import { preview } from "astro";
import type { Browser, BrowserContext, BrowserContextOptions, Page } from "playwright-core";
import { AT_ONCE, BROWSER, DESKTOP, launch, lines, PHONE, TAGS } from "./browser.ts";
import { designs } from "./folder.ts";

const DESIGN = "tab-bar/liquid-glass"; // for what the gallery does in the same way with every design
const TIMEOUT = { timeout: 30_000 };

let site: Awaited<ReturnType<typeof preview>>;
let browser: Browser;

before(async () => {
  site = await preview({ logLevel: "error", server: { port: 4390 } });
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await site?.stop();
});

/** Open a page of the gallery in a context of its own and use it. A script error or a refused file is a failure. */
async function open(
  path: string,
  options: BrowserContextOptions,
  use: (page: Page, context: BrowserContext) => Promise<void>,
) {
  const context = await browser.newContext({ viewport: DESKTOP, ...options });
  const wrong: string[] = [];
  try {
    const page = await context.newPage();
    page.on("pageerror", (error) => wrong.push(error.message));
    page.on("console", (message) => message.type() === "error" && wrong.push(message.text()));
    await page.goto(`http://localhost:${site.port}/buttertap/${path}`, {
      waitUntil: "networkidle",
    });
    await use(page, context);
    assert.deepEqual(wrong, []);
  } finally {
    await context.close();
  }
}

/** What the browser has copied. Only Chrome lets a page read it; elsewhere it is pasted into a field. */
async function copied(page: Page) {
  if (BROWSER === "chrome") return page.evaluate(() => navigator.clipboard.readText());
  await page.evaluate(() => {
    const field = document.body.appendChild(document.createElement("textarea"));
    field.id = "paste";
    field.focus();
  });
  await page.keyboard.press("ControlOrMeta+V");
  const text = await page.locator("#paste").inputValue();
  await page.evaluate(() => document.getElementById("paste")?.remove());
  return text;
}

describe("the gallery", { concurrency: AT_ONCE }, () => {
  test("the first page shows every design, live and in the sandbox", TIMEOUT, () =>
    open("", {}, async (page) => {
      const shown = await page
        .locator("iframe")
        .evaluateAll((frames) =>
          frames.map((f) => [f.getAttribute("src"), f.getAttribute("sandbox")]),
        );
      const files = designs.map(({ kind, name }) => `/buttertap/designs/${kind}/${name}.html`);
      assert.deepEqual(
        shown,
        files.map((file) => [file, "allow-scripts"]),
      );
    }),
  );

  test("a design has a page of its own, and the way back leads to its place", TIMEOUT, () =>
    open("tab-bar/", {}, async (page) => {
      await page.getByRole("link", { name: "Open full size Liquid glass" }).click();
      await page.waitForURL(`**/${DESIGN}/`);
      const title = await page.locator("h1").textContent();
      assert.equal(await page.frames()[1]?.title(), title);
      await page.getByRole("link", { name: "All designs: Tab bar" }).click();
      await page.waitForURL("**/tab-bar/#liquid-glass");
    }),
  );

  // Playwright's colorScheme reaches into the frames and would hide the switch: null leaves them alone.
  test("the switch changes the page and its designs, and the next page remembers it", TIMEOUT, () =>
    open(`${DESIGN}/`, { colorScheme: null }, async (page) => {
      const dark = () =>
        page.frames()[1]?.evaluate(() => matchMedia("(prefers-color-scheme: dark)").matches);
      const before = await dark();
      await page.getByRole("switch", { name: "Dark" }).click();
      await page.waitForTimeout(700); // the circle that spreads
      assert.equal(await dark(), !before);
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await dark(), !before);
      assert.equal(
        await page.getByRole("switch", { name: "Dark" }).getAttribute("aria-checked"),
        String(!before),
      );
    }),
  );

  for (const [form, ending] of [
    ["HTML", "html"],
    ["React", "tsx"],
    ["Astro", "astro"],
    ["shadcn", "json"],
  ] as const) {
    test(`Copy gives the exact text: ${form}`, TIMEOUT, () =>
      open(`${DESIGN}/`, {}, async (page, context) => {
        if (BROWSER === "chrome")
          await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.getByText(form, { exact: true }).click();
        await page.getByRole("button", { name: /^Copy/ }).click();
        await page.getByRole("button", { name: "Copied", exact: true }).waitFor();
        const file = `designs/${DESIGN}.${ending}`;
        const address = new URL(`/buttertap/${file}`, page.url());
        const wanted =
          form === "shadcn"
            ? `npx shadcn@latest add ${address}`
            : readFileSync(`dist/${file}`, "utf8");
        assert.equal(await copied(page), wanted);
      }),
    );
  }

  test("when the browser refuses to copy, the card shows the code", TIMEOUT, () =>
    open(`${DESIGN}/`, {}, async (page) => {
      await page.evaluate(() => {
        navigator.clipboard.write = () => Promise.reject(new Error("refused"));
      });
      await page.getByRole("button", { name: /^Copy/ }).click();
      const code = page.getByRole("textbox", { name: "Code of Liquid glass" });
      assert.equal(await code.inputValue(), readFileSync(`dist/designs/${DESIGN}.html`, "utf8"));
      await page.keyboard.press("Escape");
      assert.equal(await code.count(), 0);
    }),
  );

  test("the Tab key goes through a card in its order, the frame last", TIMEOUT, () =>
    open("tab-bar/", {}, async (page) => {
      const card = page.locator(".designs > li").first();
      await card.focus();
      for (const part of [
        card.getByRole("link", { name: "Open full size" }),
        card.getByRole("button", { name: "Copy" }),
        card.getByRole("link", { name: "Skip preview" }),
        card.locator("iframe"),
      ]) {
        await page.keyboard.press("Tab");
        const focused = await part.evaluate((element) => element === document.activeElement);
        assert.ok(focused, `the focus is not on ${part}`);
      }
    }),
  );

  // Not in axe's legacy mode, which does not look into the frames, nor at how the page holds them.
  for (const path of ["", `${DESIGN}/`]) {
    for (const colorScheme of ["light", "dark"] as const) {
      for (const viewport of [PHONE, DESKTOP]) {
        test(`axe on /${path}, ${colorScheme}, ${viewport.width} px`, TIMEOUT, () =>
          open(path, { colorScheme, viewport }, async (page) => {
            const found = await new AxeBuilder({ page }).withTags(TAGS).analyze();
            assert.deepEqual(lines(found), []);
          }),
        );
      }
    }
  }
});
