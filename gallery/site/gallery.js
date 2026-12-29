// The gallery. The address after # says what is shown: a kind (#tab-bar), one design at full size
// (#tab-bar/liquid-glass), or nothing, which is the first kind. The list is designs.json, made from the files.
const main = document.querySelector("main");
const footer = document.querySelector("footer");
const status = document.querySelector("[role=status]");
const kinds = document.querySelector("nav");
const home = document.querySelector(".home");
const sky = document.querySelector(".sky"); // the switch between light and dark
const SAVED = "buttertap-scheme";

let designs = [];
let scheme = startScheme();
let shown = null; // the design at full size, or null

/** An element with its properties and children. */
function make(tag, properties = {}, ...children) {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
}

/** A copy of a <template> in the page. */
const part = (id) => document.getElementById(id).content.cloneNode(true);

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
  const label = button.querySelector(".label");
  button.calm ??= [...label.childNodes]; // what it says otherwise
  label.replaceChildren(word);
  button.dataset.said = word;
  status.textContent = sentence;
  clearTimeout(button.timer);
  button.timer = setTimeout(() => {
    label.replaceChildren(...button.calm);
    delete button.dataset.said;
    status.textContent = "";
  }, 3000);
}

const unseen = (text) => make("span", { className: "unseen", textContent: ` ${text}` });

/** The face of a button or link: it stands on an edge and goes down under a press (gallery.css). */
const face = (icon, ...label) => make("span", { className: "face" }, part(icon), ...label);

function copyButton(design, actions) {
  const button = make("button", { type: "button", className: "key butter" });
  const label = make("span", { className: "label" }, "Copy code", unseen(design.title));
  button.append(part("melt"), face("copy-icon", label));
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
  const open = make("a", { href: address(design), className: "key" });
  open.append(face("open-icon", "Open full size", unseen(design.title)));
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
  const back = make("a", { className: "key back", href: `#${design.kind}` });
  back.append(face("back-icon", `All designs: ${words(design.kind)}`));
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
  document.title = `${main.querySelector("h1").textContent} - ButterTap`;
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

/** Show the page and the designs in the scheme. Only Chromium is sure to show a new scheme in a frame that is there. */
function showScheme() {
  document.documentElement.style.colorScheme = scheme;
  sky.setAttribute("aria-checked", String(scheme === "dark"));
  for (const [stage, design] of stages) {
    const frame = stage.querySelector("iframe");
    if (!frame || frame.style.colorScheme === schemeOf(design)) continue;
    if ("userAgentData" in navigator) frame.style.colorScheme = schemeOf(design);
    else load(stage);
  }
}

/** The new colours spread from the switch over the page. Without view transitions they are there at once. */
let spreading = null;
async function spread() {
  spreading?.skipTransition();
  const { left, top, width, height } = sky.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const mine = document.startViewTransition(showScheme);
  spreading = mine;
  try {
    await mine.ready;
    document.documentElement.animate(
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

sky.addEventListener("click", () => {
  scheme = scheme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(SAVED, scheme);
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) showScheme();
  else spread();
});

// A tap on the logo lets a drop of butter fall. The class goes first, so that the next tap starts it again.
home.addEventListener("click", (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return; // a new tab or window
  event.preventDefault(); // the first page is here already, without loading everything again
  location.hash = "";
  home.classList.remove("falls");
  home.getBoundingClientRect();
  home.classList.add("falls");
});

showScheme();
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
