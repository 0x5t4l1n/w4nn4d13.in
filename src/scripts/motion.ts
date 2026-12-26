import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText);
gsap.config({ nullTargetWarn: false });

export const MOTION = '(prefers-reduced-motion: no-preference)';
export const canMove = () => matchMedia(MOTION).matches;
export const all = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document) => [...scope.querySelectorAll<T>(selector)];
const GLYPHS = 'ACEHKNRSTX0123456789';

/** Scrolls to an element, measured after pinned sections have taken their space. */
export function travel(target: Element | number) {
  const y = typeof target === 'number' ? target : (target.closest('.pin-spacer') ?? target).getBoundingClientRect().top + scrollY;
  gsap.to(window, { scrollTo: { y, autoKill: true }, duration: canMove() ? 1.3 : 0, ease: 'power3.inOut' });
}

/** Text spins into place like the wheels of a combination lock. */
export function dial(element: Element, { delay = 0, turns = 4, each = 0.045 } = {}) {
  const split = SplitText.create(element, { type: 'words,chars', charsClass: 'wheel', wordsClass: 'wheel-word' });
  const wheels = split.chars as HTMLElement[];
  wheels.forEach((wheel, i) => {
    const strip = document.createElement('span');
    strip.className = 'wheel-strip';
    for (let k = turns + (i % 3); k >= 1; k--) {
      const ghost = document.createElement('i');
      ghost.style.top = `${-k * 100}%`;
      ghost.textContent = GLYPHS[(i * 7 + k * 5) % GLYPHS.length];
      strip.append(ghost);
    }
    strip.append(wheel.textContent ?? '');
    wheel.replaceChildren(strip);
  });
  return gsap.fromTo(
    wheels.map((wheel) => wheel.firstElementChild),
    { yPercent: (i: number) => (turns + (i % 3)) * 100 },
    { yPercent: 0, duration: 1.25, ease: 'power4.inOut', stagger: each, delay, onComplete: () => split.revert() },
  );
}

/** Entrances every page shares. Elements opt in with data attributes, and nothing is hidden before this runs. */
export function entrances() {
  gsap.matchMedia().add(MOTION, () => {
    let current = true;
    document.fonts.ready.then(() => {
      if (!current) return;
      all('[data-dial]').forEach((element) => {
        gsap.set(element, { autoAlpha: 0 });
        ScrollTrigger.create({
          trigger: element, start: 'top 90%', once: true,
          onEnter: () => { gsap.set(element, { autoAlpha: 1 }); dial(element); },
        });
      });
      ScrollTrigger.refresh();
    });

    all('[data-lit]').forEach((element) => SplitText.create(element, {
      type: 'words', autoSplit: true,
      onSplit: (split) => gsap.from(split.words, {
        opacity: 0.22, stagger: 0.05, ease: 'none',
        scrollTrigger: { trigger: element, start: 'top 85%', end: 'bottom 55%', scrub: 0.3 },
      }),
    }));

    const slides = all('[data-slide]');
    gsap.set(slides, { xPercent: (i: number) => (i % 2 ? 6 : -6), y: 40, opacity: 0 });
    ScrollTrigger.batch(slides, {
      start: 'top 94%', once: true,
      onEnter: (batch) => gsap.to(batch, { xPercent: 0, y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.07, clearProps: 'transform' }),
    });

    gsap.from('.sign span', {
      yPercent: 115, rotation: 9, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: '.sign', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
    });

    const top = document.querySelector('.top')!;
    const slide = gsap.quickTo(top, 'yPercent', { duration: 0.4, ease: 'power3' });
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => slide(self.direction === 1 && self.scroll() > 200 && !top.contains(document.activeElement) ? -110 : 0),
    });
    top.addEventListener('focusin', () => slide(0));
    return () => { current = false; };
  });

  gsap.matchMedia().add(`${MOTION} and (hover: hover) and (pointer: fine)`, () => {
    const stop = new AbortController();
    all('[data-pull]').forEach((element) => {
      const x = gsap.quickTo(element, 'x', { duration: 0.5, ease: 'power3' });
      const y = gsap.quickTo(element, 'y', { duration: 0.5, ease: 'power3' });
      element.addEventListener('pointermove', (event) => {
        const box = element.getBoundingClientRect();
        x((event.clientX - box.left - box.width / 2) * 0.3);
        y((event.clientY - box.top - box.height / 2) * 0.4);
      }, stop);
      element.addEventListener('pointerleave', () => { x(0); y(0); }, stop);
    });
    return () => stop.abort();
  });

  gsap.to('.meter', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  // Links to a place on this page glide there.
  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || link.pathname !== location.pathname) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target || link.classList.contains('skip')) return;
    event.preventDefault();
    history.pushState(null, '', link.hash);
    travel(target);
  });

  // An address with a hash is read before the pinned section has its length, so aim again.
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) setTimeout(() => { ScrollTrigger.refresh(); travel(target); }, 700);
}

export { gsap, ScrollTrigger };
