import { COLOURS, type Colour, nameOf } from "../lib/recolour.ts";
import { colour } from "./colour.ts";

/** <colour-choice>: a slider around the colour wheel, and two buttons for the design's own colours and for grey. */
class ColourChoice extends HTMLElement {
  connectedCallback() {
    // "input" comes while the slider is drawn, so the designs change under the finger.
    this.addEventListener("input", ({ target }) => {
      const wanted = COLOURS.find(
        (one) => target instanceof HTMLInputElement && one === target.value,
      );
      if (!wanted) return;
      colour.value = wanted;
      this.#show(wanted);
    });
    this.#show(colour.value);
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
