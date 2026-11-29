import { defineConfig } from "astro/config";
export default defineConfig({
  site: process.env.SITE,
  base: process.env.BASE || "/",
  i18n: { defaultLocale: "es", locales: ["es", "en"], routing: { prefixDefaultLocale: false } },
  build: { inlineStylesheets: "always" },
});
