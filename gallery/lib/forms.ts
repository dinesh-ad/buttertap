// Makes the other forms of a design from its HTML file: a React component in TypeScript, the same as an item for shadcn,
// and an Astro component. The HTML file stays the only source. Its script is written so that one type is enough for a
// strict check.
import type { Design } from "./designs.ts";

const between = (text: string, start: string, end: string) => {
  const from = text.indexOf(start) + start.length;
  return text.slice(from, text.indexOf(end, from)).trim();
};
const LOOP = /\nfor \(const root of document\.querySelectorAll\([^\n]*\) start\(root\);\s*$/;

/** What the forms share: the comment with the author and the licence, the look, the markup and the script. */
function parts(html: string) {
  const body = between(html, "<body>", "</body>");
  const script = between(body, '<script type="module">', "</script>");
  return {
    comment: between(html, "<!--", "-->"),
    style: between(html, "<style>", "</style>"),
    markup: body.slice(0, body.indexOf("<script")).trimEnd(),
    script: script
      .replace(LOOP, "")
      .replace("function start(root)", "function start(root: HTMLElement)"),
  };
}

// What a project puts on a background: in React its children and in Astro its slot, with the words of the file until then.
const CONTENT = / *<!-- Your content: from here -->\n([\s\S]*?)\n *<!-- to here -->/;

/** "liquid-glass" as "LiquidGlass": the name of the component and of its file. */
const component = (name: string) =>
  name.replace(/(?:^|-)([a-z])/g, (_, letter: string) => letter.toUpperCase());

/** HTML as JSX: class, and the names with a hyphen that React writes in another way. */
const jsx = (markup: string) =>
  markup
    .replaceAll(' class="', ' className="')
    .replace(
      / (?!aria-|data-)([a-z]+)-([a-z])([a-z]*)="/g,
      (_, a: string, b: string, c: string) => ` ${a}${b.toUpperCase()}${c}="`,
    );

const indent = (text: string, by: number) => text.replace(/^(?=.)/gm, " ".repeat(by));

/** One file for React 19 or later. A ref may return what ends it, and React puts a style with an href into the head once. */
function react({ name, html }: Design) {
  const { comment, style, markup, script } = parts(html);
  const css = style.replace(/[\\`]|\$\{/g, "\\$&");
  const root = jsx(markup.trim())
    .replace(/^<([a-z]+)/, "<$1 ref={start}")
    .replace(
      CONTENT,
      (_, words: string) =>
        `    {children === undefined ? (\n      <>\n${indent(words, 4)}\n      </>\n    ) : children}`,
    );
  const holds = CONTENT.test(markup);
  return `"use client";
/*
${comment}
*/

${holds ? 'import type { ReactNode } from "react";\n\n' : ""}const style = \`
${css}
\`;

export default function ${component(name)}(${holds ? "{ children }: { children?: ReactNode }" : ""}) {
  return (
    <>
      <style href="buttertap-${name}" precedence="default">{style}</style>
${indent(root, 4).replace(/^ */, "      ")}
    </>
  );
}

${script}
`;
}

/** One Astro component. After a move with <ClientRouter /> the script runs for what is new on the page. */
function astro({ name, html }: Design) {
  const { comment, style, markup, script } = parts(html);
  return `---
/*
${comment}
*/
---
${markup.replace(CONTENT, (_, words: string) => `    <slot>\n${indent(words, 2)}\n    </slot>`).replace(/^ {2}/gm, "")}

<style is:global>
${style}
</style>

<script>
${script}

function startAll() {
  for (const root of document.querySelectorAll<HTMLElement>(".${name}:not([data-placed])")) start(root);
}
startAll();
document.addEventListener("astro:after-swap", startAll);
</script>
`;
}

/** The React component as an item that the shadcn command line adds to a project. */
function shadcn(design: Design) {
  const { name, title, description } = design;
  return JSON.stringify({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:ui",
    title,
    description,
    author: "Dinesh Allimuthu <https://github.com/dinesh-ad/buttertap>",
    files: [{ path: `ui/${name}.tsx`, type: "registry:ui", content: react(design) }],
  });
}

/** The design for a frame of the gallery, which says if it is light or dark there, and in which colour (scripts/live-preview.ts). */
const preview = ({ html }: Design) =>
  html.replace(
    "<body>",
    `<body>
<script>
  const styles = [...document.querySelectorAll("style")];
  const own = styles.map((style) => style.textContent);
  const tell = () => parent.postMessage(own, "*");
  addEventListener("message", ({ source, data }) => {
    if (source !== parent || !data?.scheme) return; // not ours: a browser may send messages of its own
    document.documentElement.style.colorScheme = data.scheme;
    if (data.styles) styles.forEach((style, i) => { style.textContent = data.styles[i]; });
    if (data.ask) tell();
    else parent.postMessage("dressed", "*");
  });
  tell();
</script>`,
  );

/** What makes each form, by the ending of its file. */
export const MAKERS = {
  html: ({ html }: Design) => html,
  tsx: react,
  astro,
  json: shadcn,
  "preview.html": preview,
};
