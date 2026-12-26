// The header logo slips every few seconds and the safe on the home page never quite rests, so the
// footer has a button that stops both. The choice is remembered on later pages.
const KEY = 'logo-still';
const page = document.documentElement;
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-motion]')];

const read = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const show = (still: boolean) => {
  page.toggleAttribute('data-still', still);
  buttons.forEach((button) => { button.textContent = still ? 'Play motion' : 'Pause motion'; button.hidden = false; });
  document.dispatchEvent(new CustomEvent('motion-still', { detail: still }));
};

show(read());
buttons.forEach((button) => button.addEventListener('click', () => {
  const still = !page.hasAttribute('data-still');
  show(still);
  try { localStorage.setItem(KEY, still ? '1' : '0'); } catch { /* Storage is blocked: this page only. */ }
}));
