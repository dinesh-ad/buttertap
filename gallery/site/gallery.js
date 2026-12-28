// The gallery. The address after # says what is shown: a kind (#tab-bar), one design at full size
// (#tab-bar/liquid-glass), or nothing, which is the first kind. The list is designs.json, made from the files.
const main = document.querySelector("main");
const footer = document.querySelector("footer");
const status = document.querySelector("[role=status]");
const kinds = document.querySelector("nav");
const switches = [...document.querySelectorAll(".schemes button")];
const SAVED = "ui-designs-scheme";

let designs = [];
let scheme = startScheme();
let shown = null; // the design at full size, or null

/** An element with its properties and children. */
function make(tag, properties = {}, ...children) {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
}

const words = (kind) => kind[0].toUpperCase() + kind.slice(1).replaceAll("-", " ");
const address = ({ kind, name }) => `#${kind}/${name}`;
const file = ({ kind, name }) => `designs/${kind}/${name}.html`;

// Frames. A stage is the place of a frame and keeps its size. A frame is there only while its stage is within about one
// screen of the screen, so that hidden designs do not keep drawing.
const stages = new Map(); // stage: its design
const far = new Set(); // stages that are far away
const watcher = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        far.delete(target);
        if (stages.has(target) && !target.querySelector("iframe")) load(target);
      } else far.add(target);
    }
    clear();
  },
  { rootMargin: "100% 0px" },
);

/** Remove the frames that are far away, except the one that holds the focus. */
function clear() {
  for (const stage of far) {
    const frame = stage.querySelector("iframe");
    if (!frame || frame === document.activeElement) continue;
    frame.remove();
    stage.classList.remove("ready");
  }
}
// A frame that kept its place for the focus goes once the focus has left it.
addEventListener("focus", clear);
document.addEventListener("focusin", clear);

const schemeOf = ({ schemes }) => (schemes.includes(scheme) ? scheme : schemes[0]);

/** Put a new frame into the stage. The only place that makes one: scripts run, in an origin of their own. */
function load(stage) {
  const design = stages.get(stage);
  const frame = make("iframe", { title: `${design.title}, live` });
  frame.setAttribute("sandbox", "allow-scripts");
  frame.style.colorScheme = schemeOf(design);
  frame.addEventListener("load", () => stage.classList.add("ready"));
  frame.src = file(design);
  stage.querySelector("iframe")?.remove();
  stage.classList.remove("ready");
  stage.append(frame);
}

function makeStage(design) {
  const stage = make("div", { className: "stage" }, make("p", { textContent: "Loading" }));
  stage.dataset.kind = design.kind; // the style gives a tall kind a higher place
  stages.set(stage, design);
  watcher.observe(stage);
  return stage;
}

// Copying. The write starts inside the press, with the text as a promise: Safari refuses one that starts after a wait.
async function copy(design, button, actions) {
  actions.querySelector(".code")?.remove();
  const text = fetch(file(design)).then((response) => {
    if (!response.ok) throw new Error(`status ${response.status}`);
    return response.text();
  });
  try {
    const blob = text.then((code) => new Blob([code], { type: "text/plain" }));
    await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
    say(button, "Copied", `${design.title} copied`);
  } catch {
    const code = await text.catch(() => null);
    if (code === null) {
      say(
        button,
        "Not copied",
        "Not copied: the code did not load. Check the connection and try again.",
      );
      return;
    }
    const field = make("textarea", { value: code, readOnly: true, spellcheck: false });
    field.setAttribute("aria-label", `Code of ${design.title}`);
    const why = "The browser refused to copy. The code is selected here: copy it by hand.";
    actions.append(make("div", { className: "code" }, make("p", { textContent: why }), field));
    field.focus();
    field.select();
    say(button, "Not copied", `Not copied. ${why}`);
  }
}

function say(button, word, sentence) {
  button.textContent = word;
  status.textContent = sentence;
  clearTimeout(button.timer);
  button.timer = setTimeout(() => {
    button.textContent = "Copy code";
    status.textContent = "";
  }, 3000);
}

function copyButton(design, actions) {
  const button = make("button", { type: "button", textContent: "Copy code" });
  button.addEventListener("click", () => copy(design, button, actions));
  return button;
}

function about({ description, schemes }) {
  const text = make("p", { className: "about" }, description);
  if (schemes.length === 1) {
    text.append(" ", make("strong", { textContent: `${words(schemes[0])} only` }));
  }
  return text;
}

/** One design in the list. Its links come before its frame, so that a keyboard can pass the frame by. */
function card(design) {
  const heading = make("h2", { textContent: design.title, tabIndex: -1 });
  const open = make("a", { href: address(design), textContent: "Open full size" });
  open.append(make("span", { className: "unseen", textContent: ` ${design.title}` }));
  const skip = make("a", {
    className: "skip",
    href: `#${design.kind}`,
    textContent: "Skip preview",
  });
  const actions = make("div", { className: "actions" });
  actions.append(open, copyButton(design, actions), skip);
  const item = make("li", {}, heading, about(design), actions, makeStage(design));
  // The address names a kind or a design, so the focus moves here and the address stays.
  skip.addEventListener("click", (event) => {
    event.preventDefault();
    (item.nextElementSibling?.querySelector("h2") ?? footer).focus();
  });
  return item;
}

function showKind(kind) {
  const ofKind = designs.filter((design) => design.kind === kind);
  const list = make("ul", { className: "designs" }, ...ofKind.map(card));
  main.replaceChildren(make("h1", { textContent: words(kind), tabIndex: -1 }), list);
  // Back from a design at full size: to its place in the list.
  const place = shown?.kind === kind ? ofKind.indexOf(shown) : -1;
  return place < 0 ? main.querySelector("h1") : list.children[place].querySelector("h2");
}

function showDesign(design) {
  const heading = make("h1", { textContent: design.title, tabIndex: -1 });
  const back = make("a", { className: "back", href: `#${design.kind}` });
  back.textContent = `All designs: ${words(design.kind)}`;
  const actions = make("div", { className: "actions" });
  actions.append(copyButton(design, actions));
  main.replaceChildren(back, heading, about(design), actions, makeStage(design));
  return heading;
}

function showNothing() {
  const heading = make("h1", { textContent: "No design at this address", tabIndex: -1 });
  const names = designs.map((design) =>
    make("li", {}, make("a", { href: address(design), textContent: design.title })),
  );
  const all = make("p", { className: "about", textContent: "These are all the designs:" });
  main.replaceChildren(heading, all, make("ul", { className: "names" }, ...names));
  return heading;
}

/** Show what the address names. */
function show() {
  watcher.disconnect();
  stages.clear();
  far.clear();
  const wanted = location.hash.slice(1) || designs[0].kind;
  const design = designs.find((one) => address(one) === `#${wanted}`) ?? null;
  const kind = design?.kind ?? designs.find((one) => one.kind === wanted)?.kind;
  const place = design ? showDesign(design) : kind ? showKind(kind) : showNothing();
  shown = design;
  main.className = design ? "full" : "";
  for (const link of kinds.children) {
    if (link.hash === `#${kind}`) link.setAttribute("aria-current", design ? "true" : "page");
    else link.removeAttribute("aria-current");
  }
  document.title = `${main.querySelector("h1").textContent} - UI designs`;
  return place;
}

/** The scheme chosen here before, or else the device's. */
function startScheme() {
  const device = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  try {
    return localStorage.getItem(SAVED) ?? device;
  } catch {
    return device;
  }
}

/** Show the page and the designs in the scheme. Safari sees a new scheme only in a frame that loads again. */
function setScheme(chosen) {
  scheme = chosen;
  document.documentElement.style.colorScheme = scheme;
  for (const button of switches)
    button.setAttribute("aria-pressed", String(button.value === scheme));
  for (const [stage, design] of stages) {
    const frame = stage.querySelector("iframe");
    if (frame && frame.style.colorScheme !== schemeOf(design)) load(stage);
  }
}

for (const button of switches) {
  button.addEventListener("click", (event) => {
    if (button.value === scheme) return;
    try {
      localStorage.setItem(SAVED, button.value);
    } catch {
      // Storage is blocked: the choice lasts until the page is closed.
    }
    const root = document.documentElement;
    root.classList.toggle("changing", event.detail > 0); // 0: pressed with a key
    setTimeout(() => root.classList.remove("changing"), 300);
    setScheme(button.value);
  });
}

setScheme(scheme);
try {
  const response = await fetch("designs.json");
  if (!response.ok) throw new Error(`status ${response.status}`);
  designs = await response.json();
  for (const kind of new Set(designs.map((design) => design.kind))) {
    kinds.append(make("a", { href: `#${kind}`, textContent: words(kind) }));
  }
  show();
  addEventListener("hashchange", () => {
    scrollTo(0, 0);
    show().focus();
  });
} catch {
  main.replaceChildren(
    make("h1", { textContent: "The designs did not load" }),
    make("p", { className: "about", textContent: "Check the connection, then reload the page." }),
  );
}
