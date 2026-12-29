import { Setting } from "./setting.ts";

const page = document.documentElement;
const scheme = new Setting(
  "buttertap-scheme",
  ["light", "dark"],
  page.dataset.scheme === "dark" ? "dark" : "light",
);

/** <scheme-switch>: the sun and the moon. The new colours spread from it over the page as a circle. */
class SchemeSwitch extends HTMLElement {
  #spreading: ViewTransition | undefined;

  connectedCallback() {
    this.#show();
    this.#button?.addEventListener("click", () => {
      scheme.value = scheme.value === "dark" ? "light" : "dark";
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (calm || !document.startViewTransition) this.#show();
      else this.#spread();
    });
  }

  get #button() {
    return this.querySelector("button");
  }

  /** The page's scheme goes to the designs too, because a frame takes it from the page around it. */
  #show() {
    page.dataset.scheme = scheme.value;
    this.#button?.setAttribute("aria-checked", String(scheme.value === "dark"));
    if ("userAgentData" in navigator) return;
    // Only Chromium is sure to show a new scheme in a frame that is there already.
    for (const frame of document.querySelectorAll("iframe"))
      frame.src = frame.getAttribute("src") ?? "";
  }

  async #spread() {
    this.#spreading?.skipTransition();
    const { left, top, width, height } = this.getBoundingClientRect();
    const [x, y] = [left + width / 2, top + height / 2];
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const mine = document.startViewTransition(() => this.#show());
    this.#spreading = mine;
    try {
      await mine.ready;
      page.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        {
          duration: 650,
          easing: "cubic-bezier(.4, 0, .1, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    } catch {
      // Skipped by the next press: its colours are set all the same.
    }
  }
}

customElements.define("scheme-switch", SchemeSwitch);
