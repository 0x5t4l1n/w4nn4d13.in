/** What the page asks of the safe. Scroll timelines write here, the renderer reads it. */
export const createState = () => ({
  /** The safe drops away and the dial comes out with its six wheels. */
  enter: 0,
  /** 0 to 6: the whole part counts wheels already lined up. */
  pick: 0,
  open: 0,
  contact: 0,
  spin: 0,
  leave: 0,
  intro: 0,
  paused: false,
});
export type SafeState = ReturnType<typeof createState>;
