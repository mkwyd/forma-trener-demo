/** Małe funkcje pomocnicze do formatowania danych z site.ts. */
import { site } from '../data/site';

/** Numer telefonu do linku tel: („+48 500 000 000” → „+48500000000”). */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** Link do WhatsAppa (otwiera czat z numerem). */
export const whatsappHref = (number: string) => `https://wa.me/${number.replace(/\D/g, '')}`;

/** Link do Google Maps – działa dopiero po kliknięciu, nic nie ładuje się wcześniej. */
export const mapsHref = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.business.mapsQuery)}`;

/** Cena po polsku: 2040 → „2 040” (spacja nierozdzielająca, żeby liczba się nie łamała). */
export const price = (value: number) => new Intl.NumberFormat('pl-PL').format(value).replace(/\s/g, ' ');

/** Atrybuty dla linków zewnętrznych – nowa karta + bezpieczeństwo. */
export const external = { target: '_blank', rel: 'noopener noreferrer' } as const;
