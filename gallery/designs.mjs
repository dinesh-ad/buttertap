// Reads a folder of designs: <kind>/<name>.html, each with the top comment that CONTRIBUTING.md describes. Everything
// that is wrong with a file is a fault, in words; the build stops on one and the design test reports them all.
import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";

const PATH = /^[a-z]+(?:-[a-z]+)*\/[a-z]+(?:-[a-z]+)*\.html$/;
const LINES = [
  "Name",
  "Description",
  "Tags",
  "Schemes",
  "Inspiration",
  "SPDX-FileCopyrightText",
  "SPDX-License-Identifier",
];
const REPEATS = "SPDX-FileCopyrightText"; // one line for each holder
const SCHEMES = { light: ["light"], dark: ["dark"], "light, dark": ["light", "dark"] };

/** The lines of a design's top comment, by name, and what is wrong with them. */
function topComment(html) {
  const comment = /<!--([\s\S]*?)-->/.exec(html)?.[1];
  if (comment === undefined) return { lines: new Map(), faults: ["it has no top comment"] };
  const lines = new Map();
  const faults = [];
  for (const line of comment.trim().split("\n")) {
    const [, name, value] = /^([^:]*):(.*)$/.exec(line) ?? [];
    if (!LINES.includes(name)) faults.push(`unknown top line "${line.trim()}"`);
    else if (value.trim() === "") faults.push(`the top line ${name} is empty`);
    else if (lines.has(name) && name !== REPEATS) faults.push(`the top line ${name} stands twice`);
    if (LINES.includes(name)) lines.set(name, (value ?? "").trim());
  }
  for (const name of LINES) if (!lines.has(name)) faults.push(`the top line ${name} is missing`);
  const schemes = lines.get("Schemes");
  if (schemes && !Object.hasOwn(SCHEMES, schemes)) {
    faults.push(`Schemes is "${schemes}", not one of: ${Object.keys(SCHEMES).join("; ")}`);
  }
  return { lines, faults };
}

/** Every design in the folder, in the order of its path, and every fault as "path: what is wrong". */
export function readDesigns(folder) {
  const designs = [];
  const faults = [];
  const files = readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory())
    .map((entry) => join(entry.parentPath, entry.name).slice(join(folder, sep).length))
    .map((path) => path.split(sep).join("/"))
    .sort();
  for (const path of files) {
    if (!PATH.test(path)) {
      faults.push(`${path}: not a design: a design is <kind>/<name>.html, in lowercase words`);
      continue;
    }
    const { lines, faults: wrong } = topComment(readFileSync(join(folder, path), "utf8"));
    faults.push(...wrong.map((fault) => `${path}: ${fault}`));
    const [kind, name] = path.replace(/\.html$/, "").split("/");
    designs.push({
      kind,
      name,
      title: lines.get("Name"),
      description: lines.get("Description"),
      schemes: SCHEMES[lines.get("Schemes")] ?? [],
    });
  }
  return { designs, faults };
}
