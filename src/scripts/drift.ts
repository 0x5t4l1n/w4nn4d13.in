import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// These sit below the pinned stack, so they are measured after it (refreshPriority).
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // The loose slab drifts past the research panel.
  gsap.fromTo('.panel-slab', { y: 70 }, {
    y: -70, ease: 'none',
    scrollTrigger: { trigger: '.panel-slab', start: 'top bottom', end: 'bottom top', scrub: 0.7, refreshPriority: -1 },
  });

  // The orange field widens to the full page as it arrives. It starts wider than its text.
  gsap.fromTo('.ask-field', { scaleX: 0.93 }, {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '.ask', start: 'top bottom', end: 'top 25%', scrub: 0.7, refreshPriority: -1 },
  });
});
