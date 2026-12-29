import { recolour } from "../lib/recolour.ts";
import { colour } from "./colour.ts";

/**
 * <live-preview>: a design in its frame, in the colour that is chosen. The frame is an origin of its own, so the two
 * talk: it sends its styles, and gets them back in each new colour. lib/forms.ts has the frame's side.
 */
class LivePreview extends HTMLElement {
  #styles: string[] = [];
  readonly #ended = new AbortController();

  connectedCallback() {
    const { signal } = this.#ended;
    const heard = ({ source, data }: MessageEvent) => {
      if (source !== this.#frame?.contentWindow || !Array.isArray(data)) return;
      this.#styles = data.map(String);
      if (colour.value !== "original") this.#paint();
    };
    addEventListener("message", heard, { signal });
    colour.addEventListener("change", () => this.#paint(), { signal });
    this.#send(null); // asks for the styles: the frame may have sent them before this script was here
  }

  disconnectedCallback() {
    this.#ended.abort();
  }

  get #frame() {
    return this.querySelector("iframe");
  }

  #paint() {
    if (this.#styles.length === 0) return; // they come when the frame is loaded
    const css = recolour(this.#styles.join("\0"), colour.value).split("\0");
    this.#send(css);
  }

  #send(styles: string[] | null) {
    this.#frame?.contentWindow?.postMessage(styles, "*"); // its origin has no name, and the styles are no secret
  }
}

customElements.define("live-preview", LivePreview);
