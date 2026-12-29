/** One choice of the visitor. It is remembered on this device, and tells everyone who listens when it changes. */
export class Setting<Choice extends string> extends EventTarget {
  readonly #key: string;
  #value: Choice;

  constructor(key: string, choices: readonly Choice[], start: Choice) {
    super();
    this.#key = key;
    this.#value = choices.find((choice) => choice === this.#saved()) ?? start;
  }

  get value() {
    return this.#value;
  }

  set value(choice: Choice) {
    this.#value = choice;
    try {
      localStorage.setItem(this.#key, choice);
    } catch {
      // Storage is blocked: the choice lasts until the page is closed.
    }
    this.dispatchEvent(new Event("change"));
  }

  #saved() {
    try {
      return localStorage.getItem(this.#key);
    } catch {
      return null;
    }
  }
}
