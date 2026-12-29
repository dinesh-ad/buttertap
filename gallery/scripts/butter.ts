import {
  behind,
  DRIPS,
  type Drip,
  FACE,
  outline,
  STILL,
  shine,
  surface,
  under,
} from "../lib/butter.ts";

const REACH = 24; // pixels: how far to the side the pointer still draws butter to it
const GRAVITY = 1100; // pixels per second, each second
const FALLS = 74; // pixels until a drop is gone
const PATIENCE = 6; // seconds that butter drips for a pointer that does not move
const GREETING = 1.6; // seconds that waves run when a button comes into sight: with the calming, less than five

/** One drip. It is thick: it follows what pulls it slowly, and does not swing. */
class Flow {
  long: number;
  swell = 0;
  #speed = 0;
  readonly #pull: number;

  constructor(readonly drip: Drip) {
    this.long = drip.rest;
    this.#pull = 90 - drip.half * 9; // a wide drip is slower
  }

  /** One step towards a length. Says whether it still moves. */
  step(to: number, seconds: number) {
    this.#speed += (this.#pull * (to - this.long) - 15 * this.#speed) * seconds;
    this.long = Math.max(0, this.long + this.#speed * seconds);
    return Math.abs(this.#speed) > 0.4 || Math.abs(to - this.long) > 0.2;
  }

  /** The drop is gone: what is left jumps back a little, and hangs lighter. */
  letGo() {
    this.swell = 0;
    this.#speed = -130;
  }
}

/** A drop on its way down. It gets longer as it gets faster. */
class Drop {
  #x = 0;
  #from = 0;
  #fallen = FALLS;
  #speed = 0;

  constructor(readonly circle: SVGCircleElement) {}

  get falls() {
    return this.#fallen < FALLS;
  }

  start({ drip, long }: Flow) {
    const size = drip.half * 1.2;
    this.#x = drip.x;
    this.#from = long - size;
    this.#fallen = 0;
    this.#speed = 30;
    this.circle.setAttribute("r", String(size));
  }

  step(seconds: number) {
    if (!this.falls) return;
    this.#speed += GRAVITY * seconds;
    this.#fallen = Math.min(FALLS, this.#fallen + this.#speed * seconds);
    const thin = 1 - Math.min(0.22, this.#speed / 1800);
    this.circle.setAttribute(
      "transform",
      `translate(${this.#x} ${this.#from + this.#fallen}) scale(${thin} ${1 / thin})`,
    );
    this.circle.setAttribute("opacity", String(Math.min(1, (3 * (FALLS - this.#fallen)) / FALLS)));
  }
}

/** How fast the waves run (radians per second), how high they are, and how far the pointer lifts them (pixels). */
const MOODS = {
  still: { speed: 0, waves: STILL.waves, lift: 0 },
  greets: { speed: 4, waves: 4, lift: 0 },
  stirred: { speed: 5.5, waves: 4.5, lift: 4 },
  pours: { speed: 9, waves: 6, lift: 0 },
};

/** The liquid inside the key. Its waves run while it is stirred, it rises to the pointer, and a pour fills the key. */
class Waves {
  readonly #liquid = { ...STILL };
  #speed = 0; // radians per second
  #rise = 0; // pixels per second

  constructor(
    readonly front: Element,
    readonly back: Element,
    readonly light: Element,
  ) {}

  /** `at` is the pointer, 0 to 1 from left to right. Says whether anything still moves. */
  step(how: "still" | "greets" | "stirred" | "pours", at: number | null, seconds: number) {
    const liquid = this.#liquid;
    const near = (from: number, to: number, pace: number) =>
      from + (to - from) * (1 - Math.exp(-pace * seconds));
    const { speed, waves, lift } = MOODS[how];
    this.#speed = near(this.#speed, speed, how === "still" ? 1.4 : 4);
    liquid.run += this.#speed * seconds;
    liquid.waves = near(liquid.waves, waves, 3);
    liquid.lift = near(liquid.lift, lift, 5);
    if (at !== null) liquid.at = near(liquid.at, at * FACE.width, 7);
    // Full means over the top of the key. It rises like a spring, so it slops a little when it comes down.
    const to = how === "pours" ? -9 : STILL.level;
    this.#rise += (46 * (to - liquid.level) - 7 * this.#rise) * seconds;
    liquid.level += this.#rise * seconds;
    return this.#speed > 0.05 || Math.abs(this.#rise) > 0.3 || liquid.lift > 0.05;
  }

  draw() {
    const line = surface(this.#liquid);
    this.light.setAttribute("d", line);
    this.front.setAttribute("d", under(line));
    this.back.setAttribute("d", under(surface(behind(this.#liquid))));
  }
}

/**
 * The butter of one button. It flows towards the pointer; the longest drip swells and lets a drop go, again and again
 * while the pointer stays. pour() lets it run once, for a copy. At rest nothing is drawn.
 */
export class Butter {
  readonly #flows = DRIPS.map((drip) => new Flow(drip));
  readonly #drops: Drop[];
  readonly #shapes: NodeListOf<Element>;
  readonly #light: Element | null;
  readonly #waves: Waves | undefined;
  readonly #calm = matchMedia("(prefers-reduced-motion: reduce)");
  /** Where the pointer is, in the drawing's own pixels. */
  #at: number | null = null;
  /** The same from 0 to 1, from the left to the right of the key. */
  #part: number | null = null;
  #waits = 0; // seconds that are left for a pointer that does not move
  #pours = 0; // seconds that are left of a pour
  #greets = 0; // seconds that are left of the greeting
  #frame = 0;
  #then = 0;

  constructor(picture: SVGSVGElement, button: HTMLElement, signal: AbortSignal) {
    this.#drops = [...picture.querySelectorAll("circle")].map((circle) => new Drop(circle));
    this.#shapes = picture.querySelectorAll(".melt-shape");
    this.#light = picture.querySelector(".melt-shine");
    const [back, front, light] = button.querySelectorAll(".liquid path");
    if (front && back && light) this.#waves = new Waves(front, back, light);
    const follow = (event: PointerEvent) => {
      const { left, width } = button.getBoundingClientRect();
      this.#part = (event.clientX - left) / width;
      this.#at = event.clientX - picture.getBoundingClientRect().left;
      this.#waits = PATIENCE;
      this.#run();
    };
    button.addEventListener("pointerenter", follow, { signal });
    button.addEventListener("pointermove", follow, { signal });
    const leave = () => {
      this.#at = null;
      this.#part = null;
    };
    button.addEventListener("pointerleave", leave, { signal });
    const sight = new IntersectionObserver(
      (seen) => {
        if (!seen.some((one) => one.isIntersecting)) return;
        sight.disconnect();
        this.#greets = GREETING;
        this.#run();
      },
      { threshold: 1 },
    );
    sight.observe(button);
    signal.addEventListener("abort", () => {
      sight.disconnect();
      cancelAnimationFrame(this.#frame);
    });
  }

  pour() {
    this.#pours = 1.1;
    this.#run();
  }

  #run() {
    if (this.#frame || this.#calm.matches) return;
    this.#then = performance.now();
    this.#frame = requestAnimationFrame((now) => this.#step(now));
  }

  #target({ x, half, rest }: Drip) {
    if (this.#pours > 0) return rest + 20 + half * 2.5;
    if (this.#at === null) return rest;
    return rest + 4 + 20 * Math.exp(-(((x - this.#at) / REACH) ** 2));
  }

  #step(now: number) {
    // After a pause of the page the butter goes on where it was.
    const seconds = Math.min(0.032, (now - this.#then) / 1000);
    this.#then = now;
    this.#pours = Math.max(0, this.#pours - seconds);
    this.#waits = Math.max(0, this.#waits - seconds);
    const drips = this.#at !== null && this.#waits > 0;
    this.#greets = Math.max(0, this.#greets - seconds);
    const mood =
      this.#pours > 0 ? "pours" : drips ? "stirred" : this.#greets > 0 ? "greets" : "still";
    let moves = mood !== "still";
    const longest = this.#flows.reduce((a, b) => (b.long > a.long ? b : a));
    for (const flow of this.#flows) {
      const pulled = this.#pours > 0 || (flow === longest && drips);
      const near = flow.long > flow.drip.rest + 9;
      flow.swell = Math.max(0, Math.min(1, flow.swell + (pulled && near ? 1.15 : -2) * seconds));
      if (flow.swell === 1) this.#release(flow);
      moves =
        flow.step(this.#target(flow.drip) + 5 * flow.swell, seconds) || flow.swell > 0 || moves;
    }
    for (const drop of this.#drops) drop.step(seconds);
    moves = this.#waves?.step(mood, this.#part, seconds) || moves;
    this.#draw();
    this.#frame = 0;
    if (moves || this.#drops.some((drop) => drop.falls)) {
      this.#frame = requestAnimationFrame((next) => this.#step(next));
    }
  }

  #release(flow: Flow) {
    this.#drops.find((drop) => !drop.falls)?.start(flow);
    flow.letGo();
  }

  #draw() {
    this.#waves?.draw();
    const shape = this.#flows.map(({ drip, long, swell }) => outline(drip, long, swell)).join("");
    for (const path of this.#shapes) path.setAttribute("d", shape);
    const light = this.#flows.map(({ drip, long }) => shine(drip, long)).join("");
    this.#light?.setAttribute("d", light);
  }
}
