import type { APIRoute } from 'astro';
import { FEEDS } from '../data/network';

export const GET: APIRoute = ({ site }) => new Response(
  `User-agent: *\nAllow: /\n\n${[new URL('sitemap.xml', site).href, ...FEEDS].map((url) => `Sitemap: ${url}`).join('\n')}\n`,
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
