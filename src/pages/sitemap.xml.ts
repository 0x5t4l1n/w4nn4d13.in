import type { APIRoute } from 'astro';
import { SITEMAPS } from '../data/network';

export const GET: APIRoute = ({ site }) => {
  const own = ['sitemap-pages.xml', 'sitemap-subdomains.xml'].map((file) => new URL(file, site).href);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...own, ...SITEMAPS].map((url) => `  <sitemap><loc>${url}</loc></sitemap>`).join('\n')}
</sitemapindex>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
