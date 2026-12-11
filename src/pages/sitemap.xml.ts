/**
 * /sitemap.xml — alias del índice que genera @astrojs/sitemap.
 *
 * robots.txt declara /sitemap-index.xml, pero varios rastreadores (Claude-SearchBot
 * y bingbot, medido en Cloudflare en diciembre de 2026) piden /sitemap.xml igual y
 * recibían 404.
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const origin = (site ?? new URL('https://japs.ing')).origin;
  const body = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${origin}/sitemap-0.xml</loc></sitemap></sitemapindex>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
