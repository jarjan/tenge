import type { APIRoute } from "astro";
import { LOCALES } from "../scripts/i18n";
import { localeUrl } from "../scripts/params";

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const alternates = LOCALES.map(
    (locale) => `<xhtml:link rel="alternate" hreflang="${locale}" href="${localeUrl(site!, locale)}"/>`,
  ).join("");
  const urls = LOCALES.map(
    (locale) => `<url><loc>${localeUrl(site!, locale)}</loc>${alternates}</url>`,
  ).join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
