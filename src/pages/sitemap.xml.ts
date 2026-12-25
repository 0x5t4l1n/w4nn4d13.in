import type { APIRoute } from 'astro';

// Lists every page in this folder except the 404, so a new page is added by itself.
const paths = Object.keys(import.meta.glob('./**/*.astro'))
  .map((file) => file.slice(1).replace(/(index)?\.astro$/, ''))
  .filter((path) => path !== '/404')
  .map((path) => (path.endsWith('/') ? path : `${path}/`))
  .sort();

export const GET: APIRoute = ({ site }) => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n')}
</urlset>
`,
  { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
);
