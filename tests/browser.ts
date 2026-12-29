// The browser the tests drive: this machine's own Chrome (CHROME, or google-chrome on PATH), or Playwright's Firefox or
// WebKit with BROWSER=firefox or BROWSER=webkit, as the weekly workflow does. No test downloads a browser.
import { statSync } from "node:fs";
import { availableParallelism } from "node:os";
import { delimiter, join } from "node:path";
import type { AxeResults } from "axe-core";
import { chromium, firefox, webkit } from "playwright-core";

export const BROWSER = process.env.BROWSER ?? "chrome";

// Pages open at once: one for each processor, at most 8.
export const AT_ONCE = Math.min(availableParallelism(), 8);

// WCAG 2.0, 2.1 and 2.2, A and AA. axe has no wcag22a tag: no rule covers the new level A criteria.
export const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
export const PHONE = { width: 390, height: 844 };
export const DESKTOP = { width: 1440, height: 900 };

/** CHROME, or google-chrome found on PATH. */
function chromePath() {
  const name = process.env.CHROME ?? "google-chrome";
  if (name.includes("/")) return name;
  for (const folder of (process.env.PATH ?? "").split(delimiter)) {
    if (statSync(join(folder, name), { throwIfNoEntry: false })?.isFile())
      return join(folder, name);
  }
  throw new Error(`${name} is not on PATH; set CHROME to its path`);
}

export function launch() {
  if (BROWSER === "chrome") return chromium.launch({ executablePath: chromePath() });
  if (BROWSER === "firefox") return firefox.launch();
  if (BROWSER === "webkit") return webkit.launch();
  throw new Error(`BROWSER is ${BROWSER}, not chrome, firefox or webkit`);
}

/** Each axe finding in one line. */
export function lines({ violations }: AxeResults) {
  return violations.flatMap(({ id, helpUrl, nodes }) =>
    nodes.map(({ target }) => `axe ${id}: ${target.join(" ")}: ${helpUrl}`),
  );
}
