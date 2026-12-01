/**
 * Lightbox galerii na natywnym <dialog>:
 * - showModal() sam łapie focus w oknie i zamyka się klawiszem Escape,
 * - strzałki ← → przełączają zdjęcia,
 * - po zamknięciu focus wraca na kliknięte zdjęcie (ważne przy obsłudze klawiaturą).
 */
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-gallery-item]')];
const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');

if (dialog && links.length && typeof dialog.showModal === 'function') {
  const image = dialog.querySelector<HTMLImageElement>('[data-lightbox-img]')!;
  const caption = dialog.querySelector<HTMLElement>('[data-lightbox-caption]')!;
  const count = dialog.querySelector<HTMLElement>('[data-lightbox-count]')!;
  let current = 0;
  let opener: HTMLElement | null = null;

  const show = (index: number) => {
    current = (index + links.length) % links.length;
    const link = links[current];
    image.src = link.href;
    image.alt = link.dataset.alt ?? '';
    caption.textContent = link.dataset.alt ?? '';
    count.textContent = `${current + 1} / ${links.length}`;
  };

  links.forEach((link, i) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      opener = link;
      show(i);
      dialog.showModal();
    });
  });

  dialog.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => show(current - 1));
  dialog.querySelector('[data-lightbox-next]')?.addEventListener('click', () => show(current + 1));
  dialog.querySelector('[data-lightbox-close]')?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // Kliknięcie w ciemne tło (poza zdjęciem i przyciskami) zamyka okno.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    opener?.focus();
  });
}
