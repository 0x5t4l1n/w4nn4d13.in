// One entrance per kind of content, played once. Only content below the first screen is ever
// hidden, and only from here, so the page is complete without JavaScript.
const kinds: [kind: string, selector: string][] = [
  ['words', '.stack h2, .work > h2, .pocs h3, .ask h2, .policy h2, .policy h3, .contact h2'],
  ['curtain', '.panel'],
  ['slab', '.panel-slab'],
  ['row', '.rows a, .pocs-list a, .ask-list a, .policy dl > div'],
  ['rise', '.pocs-head p, .ask-copy > p, .ask-copy > a, .policy-intro > p, .policy-intro > a, .checklist li, .policy-body > p, .contact-copy p, .field, .form-end, .foot-mail, .foot-side'],
];

if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window) {
  const play = (el: HTMLElement, order: number) => {
    el.style.setProperty('--d', `${Math.min(order, 7) * 70}ms`);
    el.classList.replace('is-wait', 'is-run');
    // Dropping the classes afterwards hands the element back to its normal styles and hover states.
    setTimeout(() => {
      el.classList.remove('is-run');
      el.style.removeProperty('--d');
    }, 2200);
  };

  const seen = new IntersectionObserver((entries) => {
    entries
      .filter((e) => e.isIntersecting || e.boundingClientRect.top < 0)
      .forEach((e, order) => {
        seen.unobserve(e.target);
        play(e.target as HTMLElement, order);
      });
  }, { rootMargin: '0px 0px -12% 0px' });

  const split = (el: HTMLElement) => {
    const words = (el.textContent ?? '').trim().split(/\s+/);
    el.replaceChildren(...words.flatMap((word, i) => {
      const mask = document.createElement('span');
      const inner = document.createElement('span');
      mask.className = 'w';
      inner.style.setProperty('--i', String(i));
      inner.textContent = word;
      mask.append(inner);
      return i ? [' ', mask] : [mask];
    }));
  };

  const found = kinds.flatMap(([kind, selector]) =>
    [...document.querySelectorAll<HTMLElement>(selector)]
      .filter((el) => el.getBoundingClientRect().top > innerHeight)
      .map((el) => ({ kind, el })));

  for (const { kind, el } of found) {
    if (kind === 'words') split(el);
    el.classList.add(`rv-${kind}`, 'is-wait');
    seen.observe(el);
  }
}
