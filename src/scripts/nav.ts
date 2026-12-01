/**
 * Menu mobilne (hamburger).
 * - aria-expanded mówi czytnikom ekranu, czy menu jest otwarte,
 * - Escape zamyka menu i oddaje focus na przycisk,
 * - kliknięcie linku zamyka menu (żeby przewinięcie do sekcji było widoczne).
 */
document.documentElement.classList.add('js');

const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const nav = document.querySelector<HTMLElement>('[data-nav]');

if (toggle && nav) {
  toggle.hidden = false;

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  // Po przejściu na szeroki ekran menu nie może zostać „zawieszone” jako otwarte.
  matchMedia('(min-width: 64rem)').addEventListener('change', () => setOpen(false));
}
