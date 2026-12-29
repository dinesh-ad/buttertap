// The butter of the copy button: liquid inside the key, and drips that hang from it. The page is built with it at rest,
// and scripts/butter.ts draws it again while it flows.
export const WIDTH = 116; // pixels, the same in the drawing and on the page

/** A drip: where it hangs, half its width, and how far it hangs down when nothing happens. */
export interface Drip {
  x: number;
  half: number;
  rest: number;
}

export const DRIPS: readonly Drip[] = [
  { x: 14, half: 3, rest: 5 },
  { x: 33, half: 4.5, rest: 12 },
  { x: 55, half: 3.5, rest: 7 },
  { x: 78, half: 5.5, rest: 17 },
  { x: 101, half: 3.5, rest: 8 },
];

const round = (value: number) => Math.round(value * 100) / 100;

/** One drip as a path: it leaves the key in a soft curve, has a neck, and ends in a round tip that swells (0 to 1). */
export function outline({ x, half }: Drip, long: number, swell = 0) {
  const tip = Math.min(half * (1.12 + 0.3 * swell), long / 2);
  const neck = half * (0.86 - 0.22 * swell);
  const foot = half + Math.min(long, 11);
  const down = long - tip;
  const side = (way: 1 | -1) => [x + way * foot, x + way * neck, x + way * tip].map(round);
  const [leftFoot, leftNeck, leftTip] = side(-1);
  const [rightFoot, rightNeck, rightTip] = side(1);
  const [middle, low, end, r] = [down * 0.45, down * 0.72, down, tip].map(round);
  return (
    `M${leftFoot} 0C${leftNeck} 0 ${leftNeck} ${round(down * 0.2)} ${leftNeck} ${middle}` +
    `C${leftNeck} ${low} ${leftTip} ${low} ${leftTip} ${end}` +
    `A${r} ${r} 0 0 0 ${rightTip} ${end}` +
    `C${rightTip} ${low} ${rightNeck} ${low} ${rightNeck} ${middle}` +
    `C${rightNeck} ${round(down * 0.2)} ${rightNeck} 0 ${rightFoot} 0Z`
  );
}

/** The light on a drip: a short line on its left. */
export function shine({ x, half }: Drip, long: number) {
  if (long < half * 2.4) return "";
  const at = round(x - half * 0.4);
  return `M${at} ${round(long - half * 2)}V${round(long - half * 1.15)}`;
}

/** The face of the key that the liquid fills, in pixels. The drawing stretches with a wider key. */
export const FACE = { width: 148, height: 40 };

/** The liquid inside the key at one moment. */
export interface Liquid {
  /** From the top of the face down to the calm surface, in pixels. */
  level: number;
  /** How high the waves are, in pixels. */
  waves: number;
  /** How far the waves have run, in radians. */
  run: number;
  /** Where the pointer lifts the surface, and by how many pixels. */
  at: number;
  lift: number;
}

export const STILL: Liquid = { level: 11, waves: 2.4, run: 0, at: FACE.width / 2, lift: 0 };

/** The surface from left to right: a long and a short wave, which never meet in the same way, and the pointer's lift. */
export function surface({ level, waves, run, at, lift }: Liquid) {
  const step = FACE.width / 18;
  const points = Array.from({ length: 21 }, (_, i) => {
    const x = (i - 1) * step;
    const wave = 0.65 * Math.sin(x / 19 - run) + 0.35 * Math.sin(x / 10.5 - 1.6 * run + 1);
    return { x, y: level + waves * wave - lift * Math.exp(-(((x - at) / 26) ** 2)) };
  });
  // Through the middle of each two points, so that the line has no corner.
  return points.reduce((path, { x, y }, i) => {
    const next = points[i + 1];
    if (!next) return path;
    const middle = `${round((x + next.x) / 2)} ${round((y + next.y) / 2)}`;
    return i === 0 ? `M${middle}` : `${path}Q${round(x)} ${round(y)} ${middle}`;
  }, "");
}

/** The liquid under a surface. */
export const under = (line: string) => `${line}V${FACE.height + 2}H-6Z`;

/** The liquid behind: a little higher, and its waves come later. */
export const behind = (liquid: Liquid): Liquid => ({
  ...liquid,
  level: liquid.level - 3,
  run: liquid.run * 0.7 + 2.4,
  lift: liquid.lift * 0.6,
});
