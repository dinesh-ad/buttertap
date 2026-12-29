// What a file designs/<kind>/<name>.html says about itself, in the top comment that CONTRIBUTING.md describes.
// Everything that is wrong with a file is a fault, in words, and the build stops with all of them.
const PATH = /^\/designs\/(?<kind>[a-z]+(?:-[a-z]+)*)\/(?<name>[a-z]+(?:-[a-z]+)*)\.html$/;
const HOLDER = "SPDX-FileCopyrightText"; // the only line that may stand more than once
const LINES = [
  "Name",
  "Description",
  "Tags",
  "Schemes",
  "Inspiration",
  HOLDER,
  "SPDX-License-Identifier",
];
const SCHEMES = ["light", "dark", "light, dark"];

export interface Design {
  kind: string;
  name: string;
  title: string;
  description: string;
  /** The one scheme it has, or null when it has both. */
  only: string | null;
  html: string;
}

/** The lines of a design's top comment, by name, and what is wrong with them. */
function topComment(html: string) {
  const comment = /<!--([\s\S]*?)-->/.exec(html)?.[1];
  const lines = new Map<string, string>();
  if (comment === undefined) return { lines, faults: ["it has no top comment"] };
  const faults: string[] = [];
  for (const line of comment.trim().split("\n")) {
    const [, name = "", value = ""] = /^([^:]*):(.*)$/.exec(line) ?? [];
    if (!LINES.includes(name)) faults.push(`unknown top line "${line.trim()}"`);
    else if (value.trim() === "") faults.push(`the top line ${name} is empty`);
    else if (lines.has(name) && name !== HOLDER) faults.push(`the top line ${name} stands twice`);
    lines.set(name, value.trim());
  }
  for (const name of LINES) if (!lines.has(name)) faults.push(`the top line ${name} is missing`);
  const schemes = lines.get("Schemes");
  if (schemes && !SCHEMES.includes(schemes)) {
    faults.push(`Schemes is "${schemes}", not one of: ${SCHEMES.join("; ")}`);
  }
  return { lines, faults };
}

/** The designs in the files, a text by its path, and every fault as "path: what is wrong". */
export function readDesigns(files: Record<string, string>) {
  const designs: Design[] = [];
  const faults: string[] = [];
  for (const [path, html] of Object.entries(files)) {
    const { kind, name } = PATH.exec(path)?.groups ?? {};
    if (!kind || !name) {
      faults.push(`${path}: not a design: a design is <kind>/<name>.html, in lowercase words`);
      continue;
    }
    const { lines, faults: wrong } = topComment(html);
    faults.push(...wrong.map((fault) => `${path}: ${fault}`));
    const schemes = lines.get("Schemes") ?? "";
    designs.push({
      kind,
      name,
      title: lines.get("Name") ?? "",
      description: lines.get("Description") ?? "",
      only: schemes.includes(",") ? null : schemes,
      html,
    });
  }
  return { designs, faults };
}
