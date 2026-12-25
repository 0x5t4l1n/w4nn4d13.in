import Lenis from 'lenis';

// Evens out mouse-wheel steps. The page still scrolls natively, so the scrollbar, keyboard,
// touch, links and find-in-page behave as usual. Off for reduced motion.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let lenis: Lenis | undefined;

const apply = () => {
  lenis?.destroy();
  lenis = reduce.matches ? undefined : new Lenis({ lerp: 0.13, autoRaf: true });
};
reduce.addEventListener('change', apply);
apply();
