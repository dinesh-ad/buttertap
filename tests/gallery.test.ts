// The gallery as it is published: the files that `pnpm run build` wrote to dist/.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import { AxeBuilder } from "@axe-core/playwright";
import { preview } from "astro";
import type { Browser, BrowserContext, BrowserContextOptions, Page } from "playwright-core";
import { recolour } from "../gallery/lib/recolour.ts";
import { AT_ONCE, BROWSER, DESKTOP, launch, lines, PHONE, TAGS } from "./browser.ts";
import { designs } from "./folder.ts";

const DESIGN = "tab-bar/liquid-glass"; // for what the gallery does in the same way with every design
const TIMEOUT = { timeout: 60_000 }; // axe reads nine designs on the first page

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
      const files = designs.map(({ kind, name }) => {
        const file = `designs/${kind}/${name}.preview.html`;
        const mark = createHash("sha256")
          .update(readFileSync(`dist/${file}`))
          .digest("hex");
        return `/buttertap/${file}?${mark.slice(0, 8)}`; // so a new page never shows an old file
      });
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
      const live = page.frameLocator("iframe").locator("title"); // waits until the design is loaded
      assert.equal(await live.textContent(), title);
      await page.getByRole("link", { name: "All designs: Tab bar" }).click();
      await page.waitForURL("**/tab-bar/#liquid-glass");
    }),
  );

  // Playwright's colorScheme reaches into the frames and would hide the switch: null leaves them alone.
  test("the switch changes the page and its designs, and the next page remembers it", TIMEOUT, () =>
    open(`${DESIGN}/`, { colorScheme: null }, async (page) => {
      /** Waits until the switch and the design in its frame both say so. */
      const isDark = async (wanted: boolean) => {
        await page.getByRole("switch", { name: "Dark", checked: wanted }).waitFor();
        const live = page.locator("iframe");
        // Safari tells a frame what the device is set to, and not what the page is: here always the opposite.
        await live.evaluate(
          (one, other) => {
            one.style.colorScheme = other;
          },
          wanted ? "light" : "dark",
        );
        const frame = await (await live.elementHandle())?.contentFrame();
        assert.ok(frame);
        // A browser may send messages of its own to a frame. A design must not take them for ours.
        await page.evaluate(() => frames[0]?.postMessage({ type: "from the browser" }, "*"));
        const same = (one: string) =>
          getComputedStyle(document.documentElement).colorScheme === one &&
          [...document.styleSheets].every(({ cssRules }) => cssRules.length > 0);
        await frame.waitForFunction(same, wanted ? "dark" : "light");
        await page.waitForFunction(
          (one) => one && getComputedStyle(one).opacity === "1",
          await live.elementHandle(),
        );
      };
      const toggle = page.getByRole("switch", { name: "Dark" });
      const atFirst = (await toggle.getAttribute("aria-checked")) === "true"; // as this computer is set
      await isDark(atFirst);
      await toggle.click();
      await isDark(!atFirst);
      await page.reload();
      await isDark(!atFirst);
    }),
  );

  // One test for all that is copied: every page of a browser shares its clipboard, so two tests would disturb each other.
  test("Copy gives the exact text of each form, in the chosen colour", TIMEOUT, () =>
    open(`${DESIGN}/`, {}, async (page, context) => {
      if (BROWSER === "chrome")
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      const gives = async (form: string, text: string) => {
        await page.getByText(form, { exact: true }).click();
        await page.getByRole("button", { name: /^Copy/ }).click();
        await page.getByRole("button", { name: "Copied", exact: true }).waitFor();
        assert.equal(await copied(page), text, form);
      };
      const file = (ending: string) => `designs/${DESIGN}.${ending}`;
      const text = (ending: string) => readFileSync(`dist/${file(ending)}`, "utf8");
      const command = (ending: string) =>
        `npx shadcn@latest add ${new URL(`/buttertap/${file(ending)}`, page.url())}`;
      await gives("HTML", text("html"));
      await gives("React", text("tsx"));
      await gives("Astro", text("astro"));
      await gives("shadcn", command("json"));

      // A design may be there before the script of the page is, and must still get the colour.
      await page.route("**/_astro/*.js", (r) => void setTimeout(() => r.continue(), 500));
      await page.reload({ waitUntil: "networkidle" });
      const react = recolour(text("tsx"), "150");
      const accentOf = (code: string) => /--accent: (#\w+)/.exec(code)?.[1];
      /** Waits until the design in its frame has the main colour of this code. */
      const shows = async (code: string) => {
        const frame = await (await page.locator("iframe").elementHandle())?.contentFrame();
        assert.ok(frame);
        await frame.waitForFunction((wanted) => {
          const root = document.querySelector(".liquid-glass");
          return root && getComputedStyle(root).getPropertyValue("--accent") === wanted;
        }, accentOf(code));
      };
      const slider = page.getByRole("slider", { name: "Any colour" });
      await slider.fill("150");
      await shows(react);
      await page.getByText("Original", { exact: true }).click();
      await shows(text("tsx"));
      // Pressed where the drop rests: that gives no "input" event, and must still choose the colour.
      const { width } = (await slider.boundingBox()) ?? { width: 0 };
      await slider.click({ position: { x: 15 + ((width - 30) * 150) / 345, y: 22 } });
      await shows(react);
      await gives("React", react);
      await gives("shadcn", command("150.json"));
      assert.equal(JSON.parse(text("150.json")).files[0].content, react);
    }),
  );

  // An app that shows the page in a window of its own, or a frame in another site, often refuses the modern way only.
  test(
    "when the browser refuses to copy, the old way helps, or else the card shows the code",
    TIMEOUT,
    () =>
      open(`${DESIGN}/`, {}, async (page) => {
        const wanted = readFileSync(`dist/designs/${DESIGN}.html`, "utf8");
        const press = () => page.getByRole("button", { name: /^(Copy|Copied)/ }).click();
        // Not the real clipboard: the test above reads that one.
        const oldWay = (works: boolean) =>
          page.evaluate((one) => {
            navigator.clipboard.write = () => Promise.reject(new Error("refused"));
            document.execCommand = () => {
              document.documentElement.dataset.copied = String(getSelection());
              return one;
            };
          }, works);
        await oldWay(true);
        await press();
        await page.getByRole("button", { name: "Copied", exact: true }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.dataset.copied), wanted);
        await oldWay(false);
        await press();
        const code = page.getByRole("textbox", { name: "Code of Liquid glass" });
        assert.equal(await code.inputValue(), wanted);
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
