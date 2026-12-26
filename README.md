# w4nn4d13.in

Landing page and `/support` for w4nn4d13. Astro, GSAP and three.js, no framework runtime.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static files in dist/
```

## Where things are

| File | Holds |
|---|---|
| `src/data/site.ts` | Emails, links, Clarity ID, and every project and CVE shown |
| `src/scripts/safe.ts` | The 3D safe: its parts, and its pose for every scroll state |
| `src/scripts/home.ts` | Scroll animation on the home page, which drives the safe |
| `src/scripts/motion.ts` | Entrances and links shared by every page |
| `src/scripts/contact-form.ts` | Validation and `deliver()`, the one function that sends |
| `DESIGN.md` | Design direction and the reason for each choice |

## Contact form

`deliver()` posts to Web3Forms, which emails the message to the inbox the access key was made for.
The key is `formKey` in `src/data/site.ts`. It is public by design and ends up in the page.
To change the inbox, make a new key at web3forms.com. If sending fails, the form keeps the text and
shows the email address instead.

## Search engines

- Titles, descriptions and structured data: `src/data/seo.ts`. Keep it to things the page also says.
- `/sitemap.xml` is an index. It points to `/sitemap-pages.xml` (built from the files in `src/pages`), `/sitemap-subdomains.xml`,
  and the sitemaps the blog and other subdomains publish themselves.
- To add a subdomain, edit `src/data/network.ts`. `/robots.txt` lists the index and the two feeds.
- `public/8c7f44e48d3e49b7905b759c218c70b3.txt` proves ownership to IndexNow (Bing, Yandex and others). It is public by design.
- `public/og.png` (1200x630) is the picture shown when a link is shared.

## Analytics

Microsoft Clarity loads from `src/layouts/Base.astro` on every host except localhost.
Never put a Clarity Data Export API token in this project: everything here is public once built.

## Deploy

Pushing to `main` builds the site and publishes it to GitHub Pages at https://w4nn4d13.in/
(`.github/workflows/deploy.yml`). The custom domain is set in the repository's Pages settings.
