# w4nn4d13.in design direction

Reading this as: personal brand site for people who found a CVE write-up, a tool, or a page they want
removed, in a hard-edged black-and-white style, dial ENERGY 3 / RHYTHM 3 / MOTION 3.

Status: proposed from the brief and the existing blog identity. Not yet approved by the owner.

## Visual thesis
Software is shown as a solid block that can be taken apart. The page is monochrome plus one
orange, which marks where something broke and where to ask for yours to be checked.

| Decision | Reason |
|---|---|
| Black, white and a cool steel ground | Continues the blog's black-and-white W mark; steel separates white panels without borders |
| Orange | Marks each flaw and its CVE number, the word "vulnerabilities", the main button, and one full section: the invitation to send something in. Text on it is ink, 5.9:1 |
| Fixed theme, no toggle | Light sections are the closed product, the black section is the inside of it |
| Archivo, expanded black | The name mixes digits and letters; a wide, heavy cut gives them equal weight |
| IBM Plex Sans | Already the interface face on blog.w4nn4d13.in |
| Square corners | The W mark is a square tile |
| The slab | Repeated motif: the stack is six of them, one more stands beside the research panel |

## Interaction thesis
Material: machined metal. Heavy, exact, no bounce.

- Hover and press: `cubic-bezier(0.2, 0, 0, 1)`, 120 / 240 ms. Entrances: `cubic-bezier(0.16, 1, 0.3, 1)`, about 900 ms.
- Scroll-linked motion trails the scroll by 0.7 s, so wheel steps never show.
- Mouse-wheel steps are evened out (Lenis). Touch, keyboard and scrollbar stay native.
- The orange payloads are inserted after their line. The orange section widens to full width as it arrives.
- Load: the wordmark, then the line, then the buttons, once. Leaving the hero, the wordmark sinks back.
- Entrances differ by content: headings rise by word, list rules draw, panels uncover, slabs land together.
- Scroll: the stack opens layer by layer, holds so every label can be read, then shuts fast.
- Logo: a W in three slices, the middle one shifted with orange showing where it was. The slices slide in on the home page only, then slip every 4 s on every page, and on hover or focus, at the owner's request. A footer button stops it.
- Pages: the header stays put while the content changes.
- Hover: slabs part, a label lifts its layer, rows shift under a heavier rule. Hit areas never move.
- Reduced motion, no JavaScript, or a very short window: the stack is shown open and unpinned.

Allowed patterns: exploded isometric diagram; oversized wordmark in the hero.
Not used: gradients, glow, glass, shadows, grids, badges, monospace outside real payloads, looping motion (except the header logo).
