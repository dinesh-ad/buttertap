// The designs as the tests read them: straight from the folder. The build before the tests stops on a file that is not
// a design.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readDesigns } from "../gallery/lib/designs.ts";

const paths = readdirSync("designs", { recursive: true, withFileTypes: true })
  .filter((entry) => !entry.isDirectory())
  .map((entry) => join(entry.parentPath, entry.name))
  .sort();

export const { designs } = readDesigns(
  Object.fromEntries(paths.map((path) => [`/${path}`, readFileSync(path, "utf8")])),
);
