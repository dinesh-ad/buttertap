import { COLOURS, type Colour, nameOf } from "../lib/recolour.ts";
import { colour } from "./colour.ts";

/** <colour-choice>: a slider around the colour wheel, and two buttons for the design's own colours and for grey. */
class ColourChoice extends HTMLElement {
  connectedCallback() {
    // "input" comes while the slider is drawn, so the designs change under the finger. A press where the drop rests
    // gives only a "click".
    this.addEventListener("input", (event) => this.#choose(event.target));
    this.addEventListener("click", (event) => this.#choose(event.target));
    this.#show(colour.value);
  }

  #choose(input: EventTarget | null) {
    const wanted = COLOURS.find((one) => input instanceof HTMLInputElement && one === input.value);
    if (!wanted || wanted === colour.value) return;
    colour.value = wanted;
    this.#show(wanted);
  }

  #show(chosen: Colour) {
    const angle = Number(chosen);
    const turned = !Number.isNaN(angle);
    for (const input of this.querySelectorAll("input")) {
      if (input.type === "radio") input.checked = input.value === chosen;
      else {
        if (turned) input.value = chosen;
        input.setAttribute("aria-valuetext", nameOf(chosen));
        input.toggleAttribute("data-turned", turned);
        input.style.setProperty("--angle", String(turned ? angle : 0));
      }
    }
  }
}

customElements.define("colour-choice", ColourChoice);
