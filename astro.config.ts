// The gallery as plain files: every page is HTML at build time. The designs in designs/ are its only content.
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://dinesh-ad.github.io",
  base: "/buttertap",
  srcDir: "./gallery",
  publicDir: "./gallery/public",
  // The page's Content-Security-Policy allows files of its own and nothing inside the page.
  build: { inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
