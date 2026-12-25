const on = (name: string) => `https://${name}.w4nn4d13.in/`;

// Subdomains that publish their own sitemap. New pages there are picked up without a change here.
// The blog's own index is skipped because an index may not point to another index.
export const SITEMAPS = [
  `${on('blog')}sitemap-0.xml`,
  ...['advisory', 'aurhub', 'burpai', 'exectrace', 'openlearnx', 'usbguard', 'yalios'].map((name) => `${on(name)}sitemap.xml`),
];

// Subdomains without a usable sitemap: only their front page is listed.
// cms is left out because its pages name w4nn4d13.tech as the original.
export const FRONT_PAGES = [
  'attackgraph', 'cvedocs', 'evergreen', 'kernvigil', 'status',
  ...['117425', '150447', '19412', '29905', '30081', '41037', '41039', '42290', '45152', '55061', '55062', '59924', '9506']
    .map((id) => `cve-2026-${id}`),
].map(on);

export const FEEDS = [`${on('blog')}rss.xml`, `${on('advisory')}feed.xml`];
