import { SITE, TESTS, CVE_COUNT } from './site';

// Structured data for search engines. Every statement here is also visible on the page it describes.
const url = (path: string) => new URL(path, SITE.url).href;
const person = { '@id': url('/#person') };
const website = { '@id': url('/#website') };

export const HOME = {
  title: 'w4nn4d13 | Vulnerability research and security testing',
  description: `w4nn4d13 finds vulnerabilities in web apps, open-source packages and routers. Read ${CVE_COUNT} public CVE write-ups, or get your software tested.`,
};
export const SUPPORT = {
  title: 'Support and content removal | w4nn4d13',
  description: 'How to contact w4nn4d13 for support, and how to ask for content to be removed from w4nn4d13.in or 0d4y.dev.',
};

const shared = [
  {
    '@type': 'WebSite', ...website, url: url('/'), name: SITE.name, inLanguage: 'en', publisher: person,
  },
  {
    '@type': 'Person', ...person, name: SITE.name, url: url('/'), email: SITE.email,
    description: 'Security researcher who finds, reports and writes up software vulnerabilities.',
    knowsAbout: ['Vulnerability research', 'Web application security', 'Open-source package security', 'Router and device security', 'Active Directory attack paths'],
    sameAs: [SITE.blog, SITE.advisories, SITE.github],
  },
];
const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': [...shared, ...nodes] });

export const homeSchema = graph(
  {
    '@type': 'WebPage', '@id': url('/#webpage'), url: url('/'), name: HOME.title, description: HOME.description,
    inLanguage: 'en', isPartOf: website, about: person, primaryImageOfPage: url('/og.png'),
  },
  {
    '@type': 'Service', '@id': url('/#testing'), name: 'Software security testing', serviceType: 'Security testing',
    url: url('/#testing'), provider: person,
    description: 'Send in something you built or run. You get back what broke, how to repeat it, and how to fix it.',
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'What can be tested',
      itemListElement: TESTS.map((t) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t.title, description: t.text } })),
    },
  },
);

export const supportSchema = graph(
  {
    '@type': 'ContactPage', '@id': url('/support/#webpage'), url: url('/support/'), name: SUPPORT.title,
    description: SUPPORT.description, inLanguage: 'en', isPartOf: website, about: person,
  },
  {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE.name, item: url('/') },
      { '@type': 'ListItem', position: 2, name: 'Support and content removal', item: url('/support/') },
    ],
  },
);
