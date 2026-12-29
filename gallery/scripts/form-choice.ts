import { COPY_AS, FORMS, type Form } from "../lib/copy-as.ts";
import { form } from "./form.ts";

/** <form-choice>: the buttons for HTML, React, Astro and shadcn, with one sentence and the guide for the chosen one. */
class FormChoice extends HTMLElement {
  connectedCallback() {
    this.addEventListener("change", ({ target }) => {
      const wanted = FORMS.find(
        (one) => target instanceof HTMLInputElement && one === target.value,
      );
      if (!wanted) return;
      form.value = wanted;
      this.#show(wanted);
    });
    this.#show(form.value);
  }

  #show(chosen: Form) {
    const { about, guide } = COPY_AS[chosen];
    for (const input of this.querySelectorAll("input")) input.checked = input.value === chosen;
    this.querySelector(".form-about span")?.replaceChildren(about);
    this.querySelector(".form-about a")?.setAttribute("href", guide);
  }
}

customElements.define("form-choice", FormChoice);
