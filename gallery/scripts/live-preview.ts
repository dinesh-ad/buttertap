import { recolour } from "../lib/recolour.ts";
import { colour } from "./colour.ts";

/**
 * <live-preview>: a design in its frame, light or dark as the page is, and in the colour that is chosen. The frame is an
 * origin of its own, so the two talk: it sends its styles, and gets them back in each new colour. lib/forms.ts has the
 * frame's side. Light or dark is said too, because not every Safari hands it down to a frame (WebKit bugs 284973, 316738).
 */
class LivePreview extends HTMLElement {
  #styles: string[] = [];
  readonly #ended = new AbortController();
  readonly #switched = new MutationObserver(() => this.#send());

  connectedCallback() {
    const { signal } = this.#ended;
    const heard = ({ source, data }: MessageEvent) => {
      if (source !== this.#frame?.contentWindow) return;
      if (data === "dressed") this.dataset.dressed = ""; // from now on it is seen: before, it may be dark on a light page
      if (!Array.isArray(data)) return;
      this.#styles = data.map(String);
      if (colour.value === "original") this.#send();
      else this.#paint();
    };
    addEventListener("message", heard, { signal });
    colour.addEventListener("change", () => this.#paint(), { signal });
    this.#switched.observe(document.documentElement, { attributeFilter: ["data-scheme"] });
    this.#send({ ask: true }); // the frame may have sent its styles before this script was here
  }

  disconnectedCallback() {
    this.#ended.abort();
    this.#switched.disconnect();
  }

  get #frame() {
    return this.querySelector("iframe");
  }

  #paint() {
    if (this.#styles.length === 0) return; // they come when the frame is loaded
    this.#send({ styles: recolour(this.#styles.join("\0"), colour.value).split("\0") });
  }

  #send(more: { ask?: true; styles?: string[] } = {}) {
    const scheme = this.#frame?.dataset.only ?? document.documentElement.dataset.scheme;
    this.#frame?.contentWindow?.postMessage({ scheme, ...more }, "*"); // its origin has no name, and nothing is secret
  }
}

customElements.define("live-preview", LivePreview);
