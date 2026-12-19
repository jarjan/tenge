import { defineConfig } from "astro/config";
import netlify from "@astrojs/netlify";

// https://astro.build/config
export default defineConfig({
  site: "https://tenge.work",
  adapter: netlify({
    // The site has no edge functions; emulating them in dev would require Deno
    devFeatures: { images: true, environmentVariables: false, edgeFunctions: false },
  }),
  compressHTML: true,
  build: {
    inlineStylesheets: "auto",
  },
});
