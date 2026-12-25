import type { APIRoute } from 'astro';
import { FRONT_PAGES } from '../data/network';

export const GET: APIRoute = () => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${FRONT_PAGES.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`,
  { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
);
