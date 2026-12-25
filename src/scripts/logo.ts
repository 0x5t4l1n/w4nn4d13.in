// The header logo slips every few seconds, so the footer has a button that stops it.
// The choice is remembered, and the logo keeps still on later pages.
const KEY = 'logo-still';
const logo = document.querySelector<HTMLElement>('.top-mark')!;
const button = document.querySelector<HTMLButtonElement>('.foot-motion')!;

const read = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const show = (still: boolean) => {
  logo.toggleAttribute('data-still', still);
  button.textContent = still ? 'Play logo animation' : 'Pause logo animation';
};

show(read());
button.hidden = false;
button.addEventListener('click', () => {
  const still = !logo.hasAttribute('data-still');
  show(still);
  try { localStorage.setItem(KEY, still ? '1' : '0'); } catch { /* Storage is blocked: this page only. */ }
});
