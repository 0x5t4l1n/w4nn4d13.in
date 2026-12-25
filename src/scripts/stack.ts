import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const stage = document.querySelector<HTMLElement>('[data-stack]');

if (stage) {
  const motion = '(prefers-reduced-motion: no-preference)';
  const conditions = {
    wide: `${motion} and (min-width: 60rem) and (min-height: 600px)`,
    narrow: `${motion} and (min-width: 360px) and (max-width: 59.99rem)`,
    portrait: '(orientation: portrait)',
  };

  // Where neither fits, the stack stays in its CSS layout: open, labelled and unpinned.
  gsap.matchMedia().add(conditions, (context) => {
    const { wide, narrow } = context.conditions as Record<keyof typeof conditions, boolean>;
    if (!wide && !narrow) return;
    stage.classList.add('is-live');
    const slabs = gsap.utils.toArray<HTMLElement>('.stack-slab', stage);
    const labels = gsap.utils.toArray<HTMLElement>('.stack-label', stage);
    const texts = gsap.utils.toArray<HTMLElement>('.stack-text', stage);
    const leaders = gsap.utils.toArray<HTMLElement>('.stack-leader', stage);
    const faults = gsap.utils.toArray<SVGElement>('.slab-fault', stage);
    const list = stage.querySelector<HTMLElement>('.stack-layers')!;
    const last = slabs.length - 1;

    // Short windows and enlarged text can make neighbouring labels collide. Then nothing is pinned.
    const row = list.offsetHeight / slabs.length;
    const heights = texts.map((t) => t.offsetHeight);
    if (heights.some((h, i) => i > 0 && (h + heights[i - 1]) / 2 > row)) {
      stage.classList.remove('is-live');
      return;
    }

    // Offsets that gather the six slabs, enlarged, into one block in the middle of the list.
    const scale = () => {
      const w = slabs[0].offsetWidth;
      return Math.min(1.7, (list.offsetWidth * 0.94) / w, (list.offsetHeight * 0.86) / (w * 0.765));
    };
    const closed = {
      x: () => list.offsetWidth / 2 - (slabs[0].offsetLeft + slabs[0].offsetWidth / 2),
      y: (i: number) => {
        const el = slabs[i];
        const li = el.parentElement!;
        const centre = li.offsetTop + el.offsetTop + el.offsetHeight / 2;
        const thickness = (el.offsetWidth * 26) / 400;
        return list.offsetHeight / 2 - centre + (i - last / 2) * thickness * scale();
      },
      scale,
    };
    const open = { x: 0, y: 0, scale: 1 };

    const tl = gsap.timeline({
      scrollTrigger: {
        id: 'stack',
        trigger: stage,
        start: 'top top',
        end: () => `+=${window.innerHeight * 3.4}`,
        pin: true,
        scrub: 0.7,
        invalidateOnRefresh: true,
      },
    });

    tl.fromTo(slabs, closed, { ...open, duration: 1.7, ease: 'power3.inOut', stagger: 0.16 }, 0.5)
      .fromTo(faults, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'none', stagger: 0.16 }, 1.5)
      .fromTo(leaders, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.out', stagger: 0.16 }, 1.7)
      .fromTo(texts, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out', stagger: 0.16 }, 1.8)
      .addLabel('open', 3.2)
      .to(texts, { opacity: 0, x: 24, duration: 0.35, ease: 'power2.in', stagger: 0.03 }, 6)
      .to(leaders, { scaleX: 0, duration: 0.3, ease: 'power2.in', stagger: 0.03 }, 6.1)
      .to(faults, { opacity: 0, duration: 0.4, ease: 'none' }, 6.3)
      .to(slabs, { ...closed, duration: 0.95, ease: 'power4.in', stagger: { each: 0.05, from: 'end' } }, 6.4)
      .to('.stack-open', { opacity: 0, y: -16, duration: 0.3, ease: 'power2.in' }, 6.9)
      .fromTo('.stack-shut', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 7.6)
      .to({}, { duration: 1 }, 8);

    // The block grows into place while its section scrolls up to the pin.
    gsap.fromTo(list, { yPercent: 16, scale: 0.8 }, {
      yPercent: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: stage.parentElement, start: 'top bottom', end: 'top top', scrub: 0.7 },
    });

    // With a mouse, the layers slide against each other a little, as if they were loose.
    const follow = slabs.map((slab, i) => {
      const depth = i - last / 2;
      const move = gsap.quickTo(slab.firstElementChild, 'x', { duration: 0.9, ease: 'power3.out' });
      return (at: number) => move(at * depth * -9);
    });
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const at = (e.clientX / window.innerWidth) * 2 - 1;
      follow.forEach((f) => f(at));
    };
    const onLeave = () => follow.forEach((f) => f(0));
    stage.addEventListener('pointermove', onPointer);
    stage.addEventListener('pointerleave', onLeave);

    // A faded label must not catch clicks, so pointer events follow the open phase.
    const trigger = tl.scrollTrigger!;
    tl.eventCallback('onUpdate', () => {
      const t = tl.time();
      stage.classList.toggle('is-open', t > 2.4 && t < 6.2);
    });

    // Tabbing to a label while the stack is shut scrolls to where it can be read.
    const reveal = () => {
      const t = tl.time();
      if (t > 3 && t < 6) return;
      window.scrollTo({ top: trigger.start + (4 / tl.duration()) * (trigger.end - trigger.start), behavior: 'instant' });
    };
    labels.forEach((l) => l.addEventListener('focus', reveal));

    return () => {
      stage.classList.remove('is-live', 'is-open');
      labels.forEach((l) => l.removeEventListener('focus', reveal));
      stage.removeEventListener('pointermove', onPointer);
      stage.removeEventListener('pointerleave', onLeave);
    };
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
