import { COPY_AS } from "../lib/copy-as.ts";
import { recolour } from "../lib/recolour.ts";
import { Butter } from "./butter.ts";
import { colour } from "./colour.ts";
import { form } from "./form.ts";

const SAID_FOR = 3000; // milliseconds that a result stays on the button

/** A copy of what a <template> in the page holds. */
function part(id: string) {
  const template = document.getElementById(id);
  if (!(template instanceof HTMLTemplateElement)) throw new Error(`no template "${id}"`);
  return document.importNode(template.content, true);
}

/**
 * <copy-button design="Liquid glass" file="/buttertap/designs/tab-bar/liquid-glass">: copies the design in the form that
 * is chosen, says how it went, and shows the reason when it did not work.
 */
class CopyButton extends HTMLElement {
  #timer: number | undefined;
  #butter: Butter | undefined;
  readonly #ended = new AbortController();

  connectedCallback() {
    const { signal } = this.#ended;
    this.#button.addEventListener("click", () => this.#copy(), { signal });
    form.addEventListener("change", () => this.#rest(), { signal });
    colour.addEventListener("change", () => this.#rest(), { signal });
    const picture = this.querySelector<SVGSVGElement>(".melt");
    if (picture) this.#butter = new Butter(picture, this.#button, signal);
    this.#rest();
  }

  disconnectedCallback() {
    clearTimeout(this.#timer);
    this.#ended.abort();
  }

  get #button() {
    const button = this.querySelector("button");
    if (!button) throw new Error("<copy-button> holds no button");
    return button;
  }

  get #design() {
    return this.getAttribute("design") ?? "";
  }

  /** What is copied, in the colour that is chosen: the file, or for shadcn the command that fetches it. */
  async #text() {
    const { ending } = COPY_AS[form.value];
    const chosen = colour.value;
    const file = (one: string) => new URL(`${this.getAttribute("file")}.${one}`, location.href);
    if (form.value === "shadcn") {
      return `npx shadcn@latest add ${file(chosen === "original" ? ending : `${chosen}.${ending}`)}`;
    }
    const response = await fetch(file(ending));
    if (!response.ok) throw new Error(`status ${response.status}`);
    return recolour(await response.text(), chosen);
  }

  // The write starts inside the press, with the text as a promise: Safari refuses one that starts after a wait.
  async #copy() {
    this.#note?.remove();
    const { title } = COPY_AS[form.value];
    const text = this.#text();
    try {
      const blob = text.then((code) => new Blob([code], { type: "text/plain" }));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
    } catch {
      const code = await text.catch(() => null);
      if (!code || !this.#copyAsBefore(code)) return this.#explain(code);
    }
    this.#butter?.pour();
    this.#say("Copied", `${this.#design} copied: ${title}`);
  }

  /** The old way to copy. It is allowed in many places that refuse the new one, such as a frame in another site. */
  #copyAsBefore(code: string) {
    const field = document.createElement("textarea");
    field.className = "unseen";
    field.value = code;
    this.append(field);
    field.select();
    const done = document.execCommand("copy");
    field.remove();
    this.#button.focus({ preventScroll: true });
    return done;
  }

  get #note() {
    return this.parentElement?.querySelector(".note");
  }

  /** The reason in the card, and the code itself if there is one, to be copied by hand. */
  #explain(code: string | null) {
    this.#note?.remove(); // a second press may have been faster
    const why = code
      ? "The browser refused to copy. The code is selected here: copy it by hand."
      : "The code did not load. Check the connection and try again.";
    this.after(part("note"));
    const note = this.#note;
    const field = note?.querySelector("textarea");
    const close = () => {
      note?.remove();
      this.#button.focus();
    };
    note?.querySelector("p")?.replaceChildren(why);
    note?.querySelector("button")?.addEventListener("click", close);
    note?.addEventListener("keydown", (event) => {
      if (event instanceof KeyboardEvent && event.key === "Escape") close();
    });
    if (code && field) {
      field.value = code;
      field.setAttribute("aria-label", `Code of ${this.#design}`);
      field.focus();
      field.select();
    } else field?.remove();
    this.#say("Not copied", `Not copied. ${why}`);
  }

  #say(word: "Copied" | "Not copied", sentence: string) {
    this.dataset.said = word;
    this.querySelector(".label")?.replaceChildren(word);
    this.#status(sentence);
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => this.#rest(), SAID_FOR);
  }

  /** What the button says when nothing has just happened. The design's name is for screen readers. */
  #rest() {
    clearTimeout(this.#timer);
    if (this.dataset.said) this.#status("");
    delete this.dataset.said;
    const name = document.createElement("span");
    name.className = "unseen";
    name.textContent = ` ${this.#design}`;
    this.querySelector(".label")?.replaceChildren("Copy", name);
  }

  #status(sentence: string) {
    document.querySelector("[role=status]")?.replaceChildren(sentence);
  }
}

customElements.define("copy-button", CopyButton);
