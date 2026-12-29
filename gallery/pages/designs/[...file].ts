// Every design as files: designs/<kind>/<name> with .html, .tsx, .astro and .json, and .preview.html for the frames. The
// shadcn command fetches its file itself, so that one is there in every colour, such as <name>.240.json.
import type { APIRoute, GetStaticPaths } from "astro";
import { designs } from "../../lib/catalogue.ts";
import { MAKERS } from "../../lib/forms.ts";
import { COLOURS, recolour } from "../../lib/recolour.ts";

export const getStaticPaths = (() =>
  designs.flatMap((design) => {
    const file = (ending: string, body: string) => ({
      params: { file: `${design.kind}/${design.name}.${ending}` },
      props: { body },
    });
    const { html } = design;
    return [
      ...Object.entries(MAKERS).map(([ending, make]) => file(ending, make(design))),
      ...COLOURS.slice(1).map((colour) =>
        file(`${colour}.json`, MAKERS.json({ ...design, html: recolour(html, colour) })),
      ),
    ];
  })) satisfies GetStaticPaths;

export const GET: APIRoute<{ body: string }> = ({ props }) => new Response(props.body);
