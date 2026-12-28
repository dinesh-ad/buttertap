// Builds the gallery into a folder of plain files: the page from gallery/site, the designs, and the list of them, read
// from the files. Run by itself it writes dist/, which is what is served on the laptop and published.
import { cpSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readDesigns } from "./designs.mjs";

const path = (name) => fileURLToPath(new URL(name, import.meta.url));

/** Build into the folder `out`, which is emptied first, from one or more folders of designs. */
export function build(out, folders = [path("../designs")]) {
  const read = folders.map(readDesigns);
  const faults = read.flatMap((one) => one.faults);
  if (faults.length > 0) throw new Error(`not every file is a design:\n${faults.join("\n")}`);
  rmSync(out, { recursive: true, force: true });
  cpSync(path("site"), out, { recursive: true });
  for (const folder of folders) cpSync(folder, join(out, "designs"), { recursive: true });
  writeFileSync(join(out, "designs.json"), JSON.stringify(read.flatMap((one) => one.designs)));
}

if (import.meta.main) build(path("../dist"));
