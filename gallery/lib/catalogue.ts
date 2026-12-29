// All the designs of the gallery. Vite reads the folder, and reads a design again when it changes under `pnpm start`.
import { readDesigns } from "./designs.ts";

const files = import.meta.glob<string>("/designs/**/*", {
  query: "?raw",
  import: "default",
  eager: true,
});
const { designs, faults } = readDesigns(files);
if (faults.length > 0) throw new Error(`not every file is a design:\n${faults.join("\n")}`);

export { designs };
export const designsByKind = Map.groupBy(designs, ({ kind }) => kind);

/** "tab-bar" as "Tab bar". */
export const words = (kind: string) =>
  kind.charAt(0).toUpperCase() + kind.slice(1).replaceAll("-", " ");
