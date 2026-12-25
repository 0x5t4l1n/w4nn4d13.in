import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Leaving the hero, the name sinks back behind its mask one letter after another.
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 15%', scrub: 0.7 },
  })
    // Fixed start values: the letters may still be hidden by their CSS entrance when this is measured,
    // which happens when the page opens part-way down.
    .fromTo('.wordmark-mask > span', { y: 0, yPercent: 0 }, { y: 0, yPercent: 112, duration: 0.6, stagger: 0.05, ease: 'power1.in' }, 0.15)
    .fromTo('.hero-copy', { y: 0 }, { y: () => window.innerHeight * 0.16, duration: 1 }, 0);
});
