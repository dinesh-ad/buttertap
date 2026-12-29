// The designs in another colour. Every colour in a design turns by the same angle on the colour wheel and keeps its
// lightness, so that the colours still belong together and words are as easy to read as before.
import { ColorSpace, OKLCH, parse, serialize, sRGB, to, toGamut } from "colorjs.io/fn";

ColorSpace.register(sRGB);
ColorSpace.register(OKLCH);

/** "original", "grey", or the angle of the main colour on the wheel. */
export type Colour = "original" | "grey" | `${number}`;

export const STEP = 15;
const ANGLES = Array.from({ length: 360 / STEP }, (_, i): Colour => `${i * STEP}`);
export const COLOURS: readonly Colour[] = ["original", "grey", ...ANGLES];

/** What a colour is called, for people who do not see it. */
const NAMES = [
  "rose",
  "coral",
  "peach",
  "butter",
  "lime",
  "mint",
  "teal",
  "aqua",
  "sky",
  "blue",
  "lilac",
  "orchid",
];
export const nameOf = (colour: Colour) =>
  Number.isNaN(Number(colour)) ? colour : (NAMES[Math.round(Number(colour) / 30) % 12] ?? "");

const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;
const NEUTRAL = 0.004; // so little colour that it is black, white or grey
const GREY = 0.1; // how much colour is left in grey: a breath, so that it is not dead

const oklch = (hex: string) => to(parse(hex), OKLCH);

/** The angle of a design's main colour: --accent, or what stands for it on a dark page. */
function angleOf(text: string) {
  const main = /--accent: (#\w+)/.exec(text) ?? /--mark: light-dark\(#\w+, (#\w+)\)/.exec(text);
  if (!main?.[1]) throw new Error("a design without --accent and --mark");
  return Number(oklch(main[1]).coords[2]);
}

/** Any form of a design, or only its styles, in another colour. */
export function recolour(text: string, colour: Colour) {
  if (colour === "original") return text;
  const turn = colour === "grey" ? 0 : Number(colour) - angleOf(text);
  const done = new Map<string, string>();
  return text.replace(HEX, (hex) => {
    const next = done.get(hex) ?? turned(hex);
    done.set(hex, next);
    return next;
  });

  function turned(hex: string) {
    const old = oklch(hex);
    const [light, strong, angle] = old.coords.map(Number) as [number, number, number];
    if (strong < NEUTRAL) return hex;
    const kept = colour === "grey" ? strong * GREY : strong;
    const next = toGamut({ ...old, coords: [light, kept, angle + turn] }, { space: sRGB });
    return serialize(next, { format: "hex", collapse: false });
  }
}
