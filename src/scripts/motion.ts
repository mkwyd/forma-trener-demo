/**
 * Wszystkie animacje strony w jednym, małym pliku:
 *  1. pojawianie się treści przy przewijaniu ([data-reveal]),
 *  2. liczniki w sekcji „O mnie” ([data-count]),
 *  3. delikatny parallax zdjęcia w hero ([data-parallax]).
 *
 * Zasada: przy włączonym „ogranicz ruch” (prefers-reduced-motion) NIC się nie rusza –
 * treść jest od razu widoczna, liczby od razu mają końcową wartość.
 * IntersectionObserver = przeglądarka sama mówi, kiedy element wjeżdża na ekran
 * (dużo wydajniej niż sprawdzanie pozycji przy każdym ruchu kółkiem).
 */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- 1. Pojawianie się treści ----------
const revealItems = document.querySelectorAll<HTMLElement>('[data-reveal]');

if (reduceMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target); // animujemy tylko raz
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
  );
  revealItems.forEach((el) => revealObserver.observe(el));
}

// ---------- 2. Liczniki ----------
const counters = document.querySelectorAll<HTMLElement>('[data-count]');
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const runCounter = (el: HTMLElement) => {
  const target = Number(el.dataset.count);
  const duration = 1400;
  const start = performance.now();
  const tick = (now: number) => {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = String(Math.round(target * easeOut(progress)));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

if (!reduceMotion && 'IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          runCounter(entry.target as HTMLElement);
          counterObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.6 },
  );
  counters.forEach((el) => {
    el.textContent = '0';
    counterObserver.observe(el);
  });
}

// ---------- 3. Parallax w hero (tylko komputer) ----------
const parallax = document.querySelector<HTMLElement>('[data-parallax]');
const wide = matchMedia('(min-width: 64rem)');

if (parallax && !reduceMotion) {
  const img = parallax.querySelector('img');
  let ticking = false;

  const update = () => {
    ticking = false;
    if (!img) return;
    if (!wide.matches) {
      img.style.transform = '';
      return;
    }
    const rect = parallax.getBoundingClientRect();
    if (rect.bottom < 0) return; // hero już poza ekranem – nic nie liczymy
    // Zdjęcie przesuwa się wolniej niż strona: max kilka procent wysokości
    const offset = Math.min(window.scrollY * 0.08, rect.height * 0.08);
    img.style.transform = `translate3d(0, ${offset}px, 0) scale(1.1)`;
  };

  addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  wide.addEventListener('change', update);
  update();
}
