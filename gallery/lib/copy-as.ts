// The forms in which a design can be copied, as the page shows them. lib/forms.ts makes their files.
const GUIDE = "https://github.com/dinesh-ad/buttertap/blob/main/docs/use-a-design.md";

export const COPY_AS = {
  html: {
    title: "HTML",
    ending: "html",
    about: "One file that opens with a double click.",
    guide: GUIDE,
  },
  react: {
    title: "React",
    ending: "tsx",
    about: "One .tsx file in strict TypeScript, for React 19.",
    guide: `${GUIDE}#react`,
  },
  astro: {
    title: "Astro",
    ending: "astro",
    about: "One .astro component in strict TypeScript.",
    guide: `${GUIDE}#astro`,
  },
  shadcn: {
    title: "shadcn",
    ending: "json",
    about: "One command, for shadcn/ui with Tailwind.",
    guide: `${GUIDE}#shadcn`,
  },
} as const;

export type Form = keyof typeof COPY_AS;
export const FORMS = Object.keys(COPY_AS) as Form[];
