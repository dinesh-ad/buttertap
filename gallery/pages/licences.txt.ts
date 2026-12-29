// The licence of the library that the gallery's own script contains (lib/recolour.ts).
import licence from "/node_modules/colorjs.io/LICENSE?raw";

export const GET = () =>
  new Response(`Color.js, https://github.com/color-js/color.js\n\n${licence}`);
