// Every design as files: designs/<kind>/<name> with .html, which the frames show, .tsx, .astro and .json.
import type { APIRoute, GetStaticPaths } from "astro";
import { designs } from "../../lib/catalogue.ts";
import { MAKERS } from "../../lib/forms.ts";

export const getStaticPaths = (() =>
  designs.flatMap((design) =>
    Object.entries(MAKERS).map(([ending, make]) => ({
      params: { file: `${design.kind}/${design.name}.${ending}` },
      props: { body: make(design) },
    })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute<{ body: string }> = ({ props }) => new Response(props.body);
