/**
 * Walidacja danych z formularza – PO STRONIE SERWERA.
 * Walidacja w przeglądarce (required, maxlength) to tylko wygoda dla użytkownika:
 * bot albo ktoś z narzędziami deweloperskimi wyśle nam cokolwiek, z pominięciem HTML.
 * Dlatego tutaj sprawdzamy wszystko jeszcze raz i niczemu nie ufamy.
 */
import { contact } from '../../src/data/site';

export const LIMITS = {
  name: { min: 2, max: 80 },
  contact: { max: 120 },
  message: { min: 10, max: 2000 },
  maxLinks: 2,
} as const;

export type Field = 'name' | 'contact' | 'service' | 'message' | 'consent';

export interface ContactData {
  name: string;
  contact: string;
  contactType: 'email' | 'phone';
  service: string;
  message: string;
}

export type ValidationResult =
  | { ok: true; data: ContactData }
  | { ok: false; errors: Partial<Record<Field, string>> };

const EMAIL = /^[^\s@<>()[\]",;:\\]+@[^\s@<>()[\]",;:\\]+\.[a-z]{2,}$/i;
const PHONE = /^\+?[\d\s\-()]{9,20}$/;
// Znaki sterujące (poza nową linią i tabulatorem) nie mają czego szukać w formularzu.
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
const URL_LIKE = /(https?:\/\/|www\.)/i;
const URL_ALL = /(https?:\/\/|www\.)/gi;

/** Bierze pole jako tekst; pliki i powtórzone pola traktujemy jak brak wartości. */
const str = (form: FormData, key: string): string => {
  const value = form.get(key);
  return typeof value === 'string' ? value.normalize('NFC').trim() : '';
};

export function validate(form: FormData): ValidationResult {
  const errors: Partial<Record<Field, string>> = {};

  const name = str(form, 'name').replace(/\s+/g, ' ');
  const contactValue = str(form, 'contact');
  const service = str(form, 'service');
  const message = str(form, 'message').replace(/\r\n/g, '\n');
  const consent = str(form, 'consent');

  // Imię
  if (name.length < LIMITS.name.min) errors.name = 'Podaj imię.';
  else if (name.length > LIMITS.name.max) errors.name = `Imię może mieć maksymalnie ${LIMITS.name.max} znaków.`;
  else if (CONTROL_CHARS.test(name) || URL_LIKE.test(name) || /[<>]/.test(name)) errors.name = 'Imię zawiera niedozwolone znaki.';

  // E-mail albo telefon
  let contactType: 'email' | 'phone' = 'email';
  const digits = contactValue.replace(/\D/g, '');
  if (!contactValue) errors.contact = 'Podaj e-mail lub numer telefonu.';
  else if (contactValue.length > LIMITS.contact.max) errors.contact = 'Ten adres jest za długi.';
  else if (EMAIL.test(contactValue)) contactType = 'email';
  else if (PHONE.test(contactValue) && digits.length >= 9 && digits.length <= 15) contactType = 'phone';
  else errors.contact = 'Wpisz poprawny e-mail (np. jan@poczta.pl) albo numer telefonu.';

  // Usługa – tylko z listy, nic „wymyślonego” przez klienta
  if (!(contact.form.serviceOptions as string[]).includes(service)) errors.service = 'Wybierz usługę z listy.';

  // Wiadomość
  const links = message.match(URL_ALL)?.length ?? 0;
  if (message.length < LIMITS.message.min) errors.message = `Napisz kilka słów (min. ${LIMITS.message.min} znaków).`;
  else if (message.length > LIMITS.message.max) errors.message = `Wiadomość może mieć maksymalnie ${LIMITS.message.max} znaków.`;
  else if (CONTROL_CHARS.test(message)) errors.message = 'Wiadomość zawiera niedozwolone znaki.';
  else if (links > LIMITS.maxLinks) errors.message = 'Wiadomość zawiera za dużo linków.';

  // Zgoda RODO
  if (consent !== 'yes') errors.consent = 'Zgoda jest potrzebna, żebym mógł odpowiedzieć.';

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { name, contact: contactValue, contactType, service, message } };
}
