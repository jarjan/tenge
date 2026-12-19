import { defineConfig } from "astro/config";
import netlify from "@astrojs/netlify";

// https://astro.build/config
export default defineConfig({
  site: "https://tenge.work",
  adapter: netlify({
    // Used by the share image, see src/pages/api/og.png.ts
    includeFiles: ["./public/fonts/*.ttf"],
    // The site has no edge functions; emulating them in dev would require Deno
    devFeatures: { images: true, environmentVariables: false, edgeFunctions: false },
  }),
  compressHTML: true,
  build: {
    inlineStylesheets: "auto",
  },
});
