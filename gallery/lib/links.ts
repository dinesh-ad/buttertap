// The addresses of the gallery's own pages and files.
import type { Design } from "./designs.ts";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");
type Place = Pick<Design, "kind" | "name">;

export const homePage = `${base}/`;
export const kindPage = (kind: string) => `${base}/${kind}/`;
export const designPage = ({ kind, name }: Place) => `${base}/${kind}/${name}/`;
/** A design's files without the ending. */
export const fileOf = ({ kind, name }: Place) => `${base}/designs/${kind}/${name}`;
