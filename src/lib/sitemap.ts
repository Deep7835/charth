import { absoluteUrl, siteConfig } from "@/config/site";
import { toolPath, toolSlugs } from "@/config/tools";
import { defaultLocale, localeMeta, locales, type Locale } from "@/i18n/config";
import guides from "@/i18n/guides/en";
import { people } from "@/lib/people";

/**
 * Sitemap index at /sitemap.xml pointing to one sitemap per language
 * (/sitemaps/tr.xml …), so Search Console reports indexing per language and a
 * single language can be resubmitted on its own.
 */

/** Paths (without locale) that exist in every language. */
const paths: string[] = [
  "",
  "/tools",
  ...toolSlugs.map((slug) => toolPath(slug)),
  "/height",
  ...people.map((p) => `/height/${p.id}`),
  "/guides",
  ...guides.map((g) => `/guides/${g.slug}`),
  "/privacy",
  "/terms",
];

export const sitemapFile = (locale: Locale) => `${locale}.xml`;

const xml = (body: string) => `<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`;

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function sitemapIndexXml() {
  const items = locales
    .map((l) => `  <sitemap>\n    <loc>${absoluteUrl(`/sitemaps/${sitemapFile(l)}`)}</loc>\n    <lastmod>${siteConfig.sitemapLastmod}</lastmod>\n  </sitemap>`)
    .join("\n");
  return xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>`);
}

export function localeSitemapXml(locale: Locale) {
  const urls = paths
    .map((path) => {
      const alternates = [
        ...locales.map((l) => [localeMeta[l].hreflang, absoluteUrl(`/${l}${path}`)]),
        ["x-default", absoluteUrl(`/${defaultLocale}${path}`)],
      ]
        .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escape(href)}"/>`)
        .join("\n");
      return `  <url>\n    <loc>${escape(absoluteUrl(`/${locale}${path}`))}</loc>\n    <lastmod>${siteConfig.sitemapLastmod}</lastmod>\n${alternates}\n  </url>`;
    })
    .join("\n");
  return xml(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>`,
  );
}

export const xmlResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
