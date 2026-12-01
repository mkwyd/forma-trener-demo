/**
 * Formularz kontaktowy – strona przeglądarki.
 *  - Turnstile ładujemy dopiero, gdy formularz zbliża się do ekranu (szybsze wczytanie strony),
 *  - wysyłka przez fetch → odpowiedź JSON z serwera, bez przeładowania strony,
 *  - błędy pokazujemy przy polach (aria-invalid + aria-describedby dla czytników ekranu),
 *  - wszystkie teksty wstawiamy przez textContent, NIGDY innerHTML – nawet gdyby serwer
 *    zwrócił coś dziwnego, przeglądarka pokaże to jako zwykły tekst (ochrona przed XSS).
 */
declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
    };
    onTurnstileLoad?: () => void;
  }
}

const form = document.querySelector<HTMLFormElement>('[data-contact-form]');

if (form) {
  const status = form.querySelector<HTMLElement>('[data-form-status]')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const submitText = submit.querySelector<HTMLElement>('[data-submit-text]')!;
  const widget = form.querySelector<HTMLElement>('[data-turnstile]');
  let widgetId: string | undefined;

  // ---------- Turnstile (leniwe ładowanie) ----------
  const loadTurnstile = () => {
    if (!widget?.dataset.sitekey || document.querySelector('script[data-turnstile-script]')) return;
    window.onTurnstileLoad = () => {
      widgetId = window.turnstile?.render(widget, {
        sitekey: widget.dataset.sitekey,
        language: 'pl',
        appearance: 'interaction-only', // widżet pokazuje się tylko, gdy Cloudflare ma wątpliwości
      });
    };
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
    script.async = true;
    script.dataset.turnstileScript = '';
    document.head.append(script);
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadTurnstile();
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(form);
  } else {
    loadTurnstile();
  }
  form.addEventListener('focusin', loadTurnstile, { once: true });

  // ---------- Komunikaty ----------
  const clearErrors = () => {
    form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((el) => {
      el.hidden = true;
      el.textContent = '';
    });
    form.querySelectorAll('[aria-invalid]').forEach((el) => {
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    });
  };

  const showFieldErrors = (errors: Record<string, string>) => {
    let first: HTMLElement | null = null;
    for (const [field, message] of Object.entries(errors)) {
      const input = form.elements.namedItem(field);
      const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${CSS.escape(field)}"]`);
      if (!(input instanceof HTMLElement) || !errorEl) continue;
      errorEl.textContent = String(message);
      errorEl.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', errorEl.id);
      first ??= input;
    }
    first?.focus();
  };

  const setStatus = (message: string, isError: boolean) => {
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  };

  const setBusy = (busy: boolean) => {
    submit.disabled = busy;
    submit.setAttribute('aria-busy', String(busy));
    submitText.textContent = (busy ? submit.dataset.sendingLabel : submit.dataset.submitLabel) ?? '';
  };

  // ---------- Wysyłka ----------
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors();
    setStatus('', false);

    // Najpierw szybka kontrola w przeglądarce (komunikaty systemowe przy polach).
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (response.ok && result.ok) {
        form.reset();
        setStatus(status.dataset.success ?? '', false);
      } else {
        if (result.errors) showFieldErrors(result.errors);
        setStatus(result.message ?? status.dataset.error ?? '', true);
      }
    } catch {
      setStatus(status.dataset.error ?? '', true);
    } finally {
      setBusy(false);
      // Token Turnstile jest jednorazowy – po każdej próbie potrzebny nowy.
      if (widgetId !== undefined) window.turnstile?.reset(widgetId);
    }
  });
}

export {};
