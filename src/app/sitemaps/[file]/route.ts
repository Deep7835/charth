import { locales } from "@/i18n/config";
import { localeSitemapXml, sitemapFile, xmlResponse } from "@/lib/sitemap";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ file: sitemapFile(locale) }));
}

export async function GET(_request: Request, { params }: RouteContext<"/sitemaps/[file]">) {
  const { file } = await params;
  const locale = locales.find((l) => sitemapFile(l) === file);
  if (!locale) return new Response("Not found", { status: 404 });
  return xmlResponse(localeSitemapXml(locale));
}
