import { all, canMove, dial, gsap, MOTION, ScrollTrigger, travel } from './motion';
import { createState } from './state';

const LIVE = `${MOTION} and (min-height: 540px)`;
const canvas = document.querySelector<HTMLCanvasElement>('.safe')!;
const page = document.documentElement;
const state = createState();
const steps = all('.step');
const ticks = all('.ticks button');
const count = document.querySelector('.count b')!;
const COUNT = steps.length;

let active = -1;
const show = (index: number) => {
  if (index === active) return;
  active = index;
  const at = Math.min(index, COUNT - 1);
  steps.forEach((step, i) => step.toggleAttribute('data-on', i === at));
  ticks.forEach((tick, i) => {
    tick.toggleAttribute('data-set', i < index);
    if (i === index) tick.setAttribute('aria-current', 'step');
    else tick.removeAttribute('aria-current');
  });
  document.querySelector('.panel')!.toggleAttribute('data-done', index >= COUNT);
  const next = count.cloneNode() as HTMLElement;
  next.textContent = String(at + 1);
  document.querySelector('.count b')!.replaceWith(next);
};

const motion = gsap.matchMedia();
motion.add(LIVE, () => {
  page.classList.add('live');
  const name = all('.name span');
  gsap.set(name, { autoAlpha: 0 });
  document.fonts.ready.then(() => name.forEach((word) => {
    gsap.set(word, { autoAlpha: 1 });
    dial(word, { delay: 0.45, turns: 7, each: 0.08 });
  }));
  gsap.from('.hero-text > *', { y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1, delay: 1 });
  gsap.fromTo('.name', { yPercent: 0, scaleY: 1 }, { yPercent: -60, scaleY: 1.5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo(state, { leave: 0 }, { leave: 1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 40%', scrub: 0.6 } });
  gsap.fromTo(state, { enter: 0 }, { enter: 1, ease: 'none', scrollTrigger: { trigger: '.stack', start: 'top 85%', end: 'top top', scrub: 0.6 } });

  const LENGTH = COUNT + 3.4;
  gsap.set('.flood', { '--r': '0%' });
  const work = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      id: 'stack', trigger: '.stack', start: 'top top', end: () => `+=${innerHeight * 5.5}`, pin: true, scrub: 0.5, anticipatePin: 1,
      onUpdate: (self) => show(Math.min(COUNT, Math.floor(self.progress * LENGTH))),
    },
  })
    .fromTo(state, { pick: 0 }, { pick: COUNT, duration: COUNT }, 0)
    .fromTo(state, { open: 0 }, { open: 1, duration: 2.7 }, COUNT)
    .fromTo('.opened', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, COUNT + 1.75)
    .fromTo('.opened span', { yPercent: 120, rotation: 10 }, { yPercent: 0, rotation: 0, duration: 0.5, stagger: 0.05, ease: 'back.out(1.6)' }, COUNT + 1.75)
    .to('.flood', { '--r': '150%', duration: 0.8, ease: 'power2.in' }, COUNT + 2.6);
  show(0);
  const pin = work.scrollTrigger!;
  const stop = new AbortController();
  const jump = (i: number) => pin.start + ((i + 0.8) / LENGTH) * (pin.end - pin.start);
  ticks.forEach((tick, i) => tick.addEventListener('click', () => travel(jump(i)), stop));

  /* Rows of product names slide against each other and lean with the scroll. */
  all('.belt').forEach((belt, i) => {
    const distance = () => belt.scrollWidth - innerWidth;
    gsap.fromTo(belt, { x: () => (i % 2 ? -distance() : 0) }, {
      x: () => (i % 2 ? 0 : -distance()), ease: 'none',
      scrollTrigger: { trigger: '.names', start: 'top bottom', end: 'bottom top', scrub: 0.4, invalidateOnRefresh: true },
    });
  });
  const lean = gsap.quickTo('.belt li', 'skewX', { duration: 0.4, ease: 'power3' });
  ScrollTrigger.create({ trigger: '.names', onUpdate: (self) => lean(gsap.utils.clamp(-16, 16, self.getVelocity() / -140)) });
  const upright = () => { lean(0); };
  ScrollTrigger.addEventListener('scrollEnd', upright);

  /* Each payload drops into its line, the way it was inserted. */
  all('.pocs li').forEach((item) => {
    gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 85%', end: 'top 42%', scrub: 0.4 } })
      .from(item.querySelector('.before'), { xPercent: -30, opacity: 0, duration: 0.5 }, 0)
      .from(item.querySelector('.after'), { x: 160, opacity: 0, duration: 0.5 }, 0)
      .from(item.querySelector('mark'), { y: -130, rotation: -9, opacity: 0, duration: 0.6, ease: 'back.out(1.7)' }, 0.4);
  });

  /* The rows slide in from the right edge like the bolts of a safe door. */
  all('.bolt').forEach((bolt) => {
    gsap.from(bolt, { xPercent: 104, ease: 'none', scrollTrigger: { trigger: bolt.parentElement, start: 'top 98%', end: 'top 58%', scrub: 0.5 } });
  });
  gsap.fromTo(state, { contact: 0 }, { contact: 1, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.meet', start: 'top bottom', end: 'top top', scrub: 0.5 } });

  /* Nothing is drawn while a sheet covers the whole window. */
  const sheets = all('.sheet, .foot');
  const near = () => {
    canvas.dataset.near = String(!sheets.some((sheet) => {
      const box = sheet.getBoundingClientRect();
      return box.top <= 0 && box.bottom >= innerHeight;
    }));
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: near, onRefresh: near });

  return () => {
    stop.abort();
    ScrollTrigger.removeEventListener('scrollEnd', upright);
    page.classList.remove('live');
    Object.assign(state, { ...createState(), intro: 1 });
  };
});

const hero = document.querySelector<HTMLElement>('.hero')!;
hero.addEventListener('pointerdown', (event) => {
  if (!canMove() || (event.target as Element).closest('a, button')) return;
  let last = event.clientX;
  let speed = 0;
  gsap.killTweensOf(state, 'spin');
  const stop = new AbortController();
  addEventListener('pointermove', (e) => { speed = (e.clientX - last) * -0.012; last = e.clientX; state.spin += speed; }, stop);
  const drop = () => { stop.abort(); gsap.to(state, { spin: state.spin + speed * 24, duration: 2.2, ease: 'power3.out' }); };
  addEventListener('pointerup', drop, stop);
  addEventListener('pointercancel', drop, stop);
});

document.addEventListener('motion-still', (event) => { state.paused = (event as CustomEvent<boolean>).detail; });
state.paused = page.hasAttribute('data-still');

// The 3D code is large, so it loads after the text is on screen.
Promise.all([import('./safe'), document.fonts.ready]).then(([{ mountSafe }]) => {
  const scene = mountSafe(canvas, state, getComputedStyle(page).getPropertyValue('--display'));
  const live = () => page.classList.contains('live');
  if (!live()) state.intro = 1;
  scene.render(0);
  if (live()) gsap.to(state, { intro: 1, duration: 1.9, ease: 'bounce.out', delay: 0.35 });
  gsap.ticker.add((_, delta) => {
    if (live() && canvas.dataset.near !== 'false' && !document.hidden) scene.render(Math.min(delta, 50) / 1000);
  });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') scene.aim((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); }, { passive: true });
  addEventListener('resize', () => { if (!live()) requestAnimationFrame(() => scene.render(0)); });
}).catch(() => { canvas.hidden = true; });
