/**
 * ============================================================
 *  JEDYNE MIEJSCE Z TREŚCIĄ STRONY
 * ============================================================
 *  Żeby przerobić stronę dla nowego klienta, zmieniasz głównie ten plik
 *  (plus zdjęcia w src/assets/images). Komponenty w src/components
 *  nie zawierają żadnych tekstów na sztywno.
 *
 *  Uwaga: wszystko tutaj trafia do publicznego HTML-a.
 *  NIGDY nie wpisuj tu kluczy API ani haseł. Te idą do zmiennych
 *  środowiskowych w Cloudflare (patrz .env.example).
 */

// ---------- Typy (podpowiedzi w edytorze + błędy przy literówkach) ----------

export type SectionId =
  | 'hero'
  | 'about'
  | 'offer'
  | 'process'
  | 'pricing'
  | 'results'
  | 'testimonials'
  | 'gallery'
  | 'faq'
  | 'contact';

export interface Link {
  label: string;
  href: string;
}

// ---------- Ustawienia ogólne ----------

export const site = {
  /** Adres docelowy strony (bez ukośnika na końcu). Używany w SEO, sitemap i OG. */
  url: 'https://forma-trener-demo.maks-wydorski.workers.dev',
  lang: 'pl',
  locale: 'pl_PL',

  /** Kolejność sekcji na stronie głównej. Usuń wpis, żeby ukryć sekcję. */
  sections: [
    'hero',
    'about',
    'offer',
    'process',
    'pricing',
    'results',
    'testimonials',
    'gallery',
    'faq',
    'contact',
  ] satisfies SectionId[] as SectionId[],

  /** Informacja o stronie demonstracyjnej. Ustaw `enabled: false` dla prawdziwego klienta. */
  demo: {
    enabled: true,
    text: 'Strona demonstracyjna – firma fikcyjna.',
    author: 'Maksymilian Wydorski',
  },

  // ---------- Wygląd ----------
  theme: {
    colors: {
      bg: '#F3EFE7', // ciepła złamana biel
      bgAlt: '#E9E3D7', // odrobinę ciemniejsze tło dla wybranych sekcji
      ink: '#161614', // prawie czarny – tekst
      inkMuted: '#55524B', // tekst drugorzędny
      line: '#D3CCBE', // cienkie linie podziału
      accent: '#1F4D3A', // głęboka zieleń
      accentInk: '#F3EFE7', // tekst na tle akcentu
    },
    fonts: {
      display: 'Newsreader', // nagłówki (szeryf)
      body: 'Schibsted Grotesk', // tekst
    },
  },

  // ---------- Dane firmy ----------
  business: {
    brand: 'FORMA',
    name: 'FORMA – Michał Nowak, trener personalny',
    person: 'Michał Nowak',
    role: 'Trener personalny',
    city: 'Warszawa',
    district: 'Mokotów',
    // Celowo oczywiste placeholdery – to firma fikcyjna.
    street: 'ul. Przykładowa 1',
    postalCode: '00-000',
    nip: '000-000-00-00',
    phone: '+48 500 000 000',
    email: 'kontakt@forma.example',
    whatsapp: '48500000000', // sam numer z kierunkowym, bez plusa i spacji
    /** Link „Umów termin” – zewnętrzny system zapisów (placeholder). */
    bookingUrl: 'https://booksy.com/pl-pl/',
    /** Przybliżona lokalizacja do linku w Google Maps (środek Mokotowa). */
    geo: { lat: 52.1935, lng: 21.0262 },
    mapsQuery: 'Mokotów, Warszawa',
    /** `days`/`time` – tekst na stronie; `dayOfWeek`/`opens`/`closes` – dla Google (JSON-LD). */
    hours: [
      {
        days: 'Poniedziałek – piątek',
        time: '6:30 – 21:00',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '06:30',
        closes: '21:00',
      },
      { days: 'Sobota', time: '8:00 – 14:00', dayOfWeek: ['Saturday'], opens: '08:00', closes: '14:00' },
      { days: 'Niedziela', time: 'nieczynne', dayOfWeek: [] as string[], opens: '', closes: '' },
    ],
    priceRange: '150–2040 zł',
    socials: [
      { label: 'Instagram', href: 'https://www.instagram.com/' },
      { label: 'Facebook', href: 'https://www.facebook.com/' },
      { label: 'Strava', href: 'https://www.strava.com/' },
    ] as Link[],
  },

  // ---------- SEO ----------
  seo: {
    title: 'FORMA – trener personalny Warszawa Mokotów | Michał Nowak',
    description:
      'Treningi personalne na Mokotowie i online. Plan pod Twój kalendarz, technikę i cel – od powrotu do formy po pierwszy triathlon. Umów konsultację.',
    ogImage: '/og.jpg',
  },

  nav: [
    { label: 'O mnie', href: '/#o-mnie' },
    { label: 'Oferta', href: '/#oferta' },
    { label: 'Cennik', href: '/#cennik' },
    { label: 'Opinie', href: '/#opinie' },
    { label: 'FAQ', href: '/#faq' },
    { label: 'Kontakt', href: '/#kontakt' },
  ] as Link[],
};

// ---------- Sekcje ----------

export const hero = {
  eyebrow: 'Trener personalny · Warszawa Mokotów',
  // Każdy element tablicy to osobna linia (animowana po kolei).
  title: ['Forma, która', 'mieści się', 'w kalendarzu.'],
  lead: 'Trzy treningi w tygodniu, plan dopasowany do Twojej pracy i ktoś, kto pilnuje techniki. Bez diet cud i bez spiny.',
  primaryCta: { label: 'Umów konsultację', href: '#kontakt' },
  secondaryCta: { label: 'Zobacz ofertę', href: '#oferta' },
  facts: ['Studio na Mokotowie', 'Treningi online', 'Od 2014 roku'],
  scrollCue: { label: 'Przewiń', href: '#o-mnie' },
  image: { src: 'hero.jpg', alt: 'Podopieczna wykonuje martwy ciąg ze sztangą, trener obserwuje technikę' },
};

export const about = {
  number: '01',
  label: 'O mnie',
  title: 'Trenuję ludzi, którzy nie mają czasu na trenowanie.',
  paragraphs: [
    'Przez sześć lat pracowałem w korporacji i wiem, jak wygląda tydzień, w którym trening wypada jako pierwszy. Dlatego nie układam planów „idealnych”, tylko takie, które da się zrobić w realnym życiu: z delegacją, chorym dzieckiem i spotkaniem o 18:00.',
    'Zaczynamy od tego, jak się ruszasz i ile masz czasu. Dopiero potem dobieramy ćwiczenia. Większość moich podopiecznych to osoby 30+, które wracają do sportu po przerwie, oraz biegacze i triathloniści, którzy chcą przestać łapać kontuzje.',
  ],
  certificates: [
    'Certyfikat trenera personalnego – [nazwa organizacji]',
    'Kurs przygotowania motorycznego – [placeholder]',
    'Trening funkcjonalny i mobilność – [placeholder]',
    'Pierwsza pomoc – [placeholder]',
  ],
  // Liczby przykładowe – to firma fikcyjna.
  stats: [
    { value: 11, suffix: '', label: 'lat doświadczenia' },
    { value: 240, suffix: '+', label: 'podopiecznych' },
    { value: 38, suffix: '', label: 'ukończonych maratonów i triathlonów' },
  ],
  statsNote: 'Liczby przykładowe.',
  image: { src: 'about.jpg', alt: 'Trener omawia z podopieczną wyniki na tablecie' },
};

export const offer = {
  number: '02',
  label: 'Oferta',
  title: 'Cztery sposoby na wspólną pracę',
  services: [
    {
      id: 'personal',
      name: 'Trening personalny 1:1',
      forWho: 'Dla osób, które chcą szybkich efektów i pełnej uwagi trenera.',
      description:
        'Godzina w studiu tylko dla Ciebie. Uczymy się techniki od podstaw, a obciążenia rosną wtedy, kiedy ciało jest na to gotowe.',
      includes: ['Plan aktualizowany co 4 tygodnie', 'Kontrola techniki na każdym powtórzeniu', 'Wskazówki żywieniowe na co dzień'],
    },
    {
      id: 'pair',
      name: 'Trening w parach',
      forWho: 'Dla par, przyjaciół i współpracowników, którzy chcą się nawzajem motywować.',
      description:
        'Ten sam czas, dwa indywidualne plany. Trenujecie razem, ale każde z Was robi to, czego potrzebuje. Taniej niż dwa treningi 1:1.',
      includes: ['Osobny plan dla każdej osoby', 'Elastyczne terminy rano i wieczorem', 'Rabat na pakiety'],
    },
    {
      id: 'online',
      name: 'Plan online z prowadzeniem',
      forWho: 'Dla osób spoza Warszawy i tych, które trenują na swojej siłowni.',
      description:
        'Plan w aplikacji, nagrania ćwiczeń i cotygodniowe podsumowanie. Wysyłasz filmik z serii, a ja odpisuję, co poprawić.',
      includes: ['Plan na 4 tygodnie w aplikacji', 'Analiza techniki z nagrań', 'Rozmowa wideo raz w miesiącu'],
    },
    {
      id: 'consult',
      name: 'Konsultacja startowa',
      forWho: 'Dla każdego, kto zaczyna i chce wiedzieć, od czego.',
      description:
        'Rozmawiamy o celu, zdrowiu i grafiku, a potem sprawdzamy, jak się ruszasz. Wychodzisz z konkretnym planem pierwszych tygodni – niezależnie od tego, czy zostaniesz ze mną.',
      includes: ['Wywiad i ocena ruchu', 'Pomiary wyjściowe', 'Plan pierwszych 2 tygodni na piśmie'],
    },
  ],
};

export const process = {
  number: '03',
  label: 'Jak wygląda współpraca',
  title: 'Od pierwszej rozmowy do pierwszych efektów',
  steps: [
    {
      title: 'Konsultacja',
      text: '60 minut rozmowy i testów ruchowych. Ustalamy cel, który da się zmierzyć, i realny grafik.',
    },
    {
      title: 'Plan',
      text: 'W ciągu trzech dni dostajesz plan na pierwsze cztery tygodnie, rozpisany pod Twój sprzęt i czas.',
    },
    {
      title: 'Treningi',
      text: 'Trenujemy w studiu albo online. Po każdym tygodniu krótkie podsumowanie i korekta planu.',
    },
    {
      title: 'Efekty',
      text: 'Co miesiąc porównujemy pomiary i wyniki. Gdy cel jest osiągnięty, ustalamy kolejny albo uczę Cię trenować samodzielnie.',
    },
  ],
};

export const pricing = {
  number: '04',
  label: 'Cennik',
  title: 'Proste ceny, bez abonamentów',
  note: 'Ceny mają charakter informacyjny. Płatność na miejscu lub przelewem po potwierdzeniu terminu – na stronie nic nie kupujesz.',
  plans: [
    {
      name: 'Pojedynczy trening',
      price: 200,
      unit: 'zł',
      period: '60 min',
      features: ['Trening 1:1 w studiu', 'Dobry na start albo „na próbę”'],
      featured: false,
    },
    {
      name: 'Pakiet 8',
      price: 1440,
      unit: 'zł',
      period: '180 zł / trening',
      features: ['8 treningów 1:1', 'Plan na 4 tygodnie', 'Ważny 6 tygodni'],
      featured: false,
    },
    {
      name: 'Pakiet 12',
      price: 2040,
      unit: 'zł',
      period: '170 zł / trening',
      features: ['12 treningów 1:1', 'Plan i pomiary co miesiąc', 'Wskazówki żywieniowe', 'Ważny 8 tygodni'],
      featured: true,
      badge: 'Najczęściej wybierany',
    },
    {
      name: 'Plan online',
      price: 390,
      unit: 'zł',
      period: 'miesięcznie',
      features: ['Plan w aplikacji', 'Analiza nagrań techniki', 'Rozmowa wideo co miesiąc'],
      featured: false,
    },
  ],
  extras: 'Trening w parach: 280 zł za sesję dla dwóch osób. Konsultacja startowa: 150 zł, odliczane od pierwszego pakietu.',
};

export const results = {
  number: '05',
  label: 'Efekty',
  title: 'Co się zmienia po kilku miesiącach',
  disclaimer: 'Przykładowe historie – firma i osoby są fikcyjne.',
  items: [
    {
      name: 'Kasia, 34 lata',
      duration: '5 miesięcy',
      goal: 'Powrót do formy po ciąży',
      metrics: [
        { label: 'Martwy ciąg', before: '0 kg', after: '70 kg' },
        { label: 'Obwód talii', before: '86 cm', after: '74 cm' },
      ],
      quote: 'Najważniejsze, że plecy przestały boleć przy noszeniu małej.',
    },
    {
      name: 'Tomek, 41 lat',
      duration: '7 miesięcy',
      goal: 'Pierwszy półmaraton',
      metrics: [
        { label: '10 km', before: '58:40', after: '49:15' },
        { label: 'Półmaraton', before: '—', after: '1:52:30' },
      ],
      quote: 'Pierwszy sezon biegania bez kontuzji kolana.',
    },
    {
      name: 'Ania, 29 lat',
      duration: '4 miesiące',
      goal: 'Siła i lepsze samopoczucie',
      metrics: [
        { label: 'Przysiad', before: '30 kg', after: '65 kg' },
        { label: 'Podciągnięcia', before: '0', after: '4' },
      ],
      quote: 'Pierwsze podciągnięcie w życiu. Serio.',
    },
  ],
};

export const testimonials = {
  number: '06',
  label: 'Opinie',
  title: 'Co mówią podopieczni',
  disclaimer: 'Opinie przykładowe – firma i osoby są fikcyjne.',
  items: [
    {
      text: 'Michał ułożył mi treningi tak, że mieszczę się z nimi przed pracą. Po raz pierwszy od studiów trenuję dłużej niż dwa miesiące.',
      author: 'Paweł',
      detail: 'pakiet 12, studio',
    },
    {
      text: 'Przygotowywał mnie do pierwszego triathlonu na dystansie 1/4. Dotarłam do mety z uśmiechem i bez bólu barku, który męczył mnie od lat.',
      author: 'Magda',
      detail: 'plan online',
    },
    {
      text: 'Trenujemy z żoną w parze. Każde ma swój plan, a i tak robimy to razem. Najlepiej wydane pieniądze w tym roku.',
      author: 'Rafał i Ola',
      detail: 'trening w parach',
    },
    {
      text: 'Konkret, zero oceniania. Przyszłam z bólem kolan, wyszłam z planem i listą ćwiczeń do domu. Po ośmiu tygodniach biegam bez bólu.',
      author: 'Ewa',
      detail: 'konsultacja + pakiet 8',
    },
  ],
};

export const gallery = {
  number: '07',
  label: 'Studio',
  title: 'Kameralne studio na Mokotowie',
  text: 'Jedna sala, nigdy więcej niż dwie osoby naraz. Wolne ciężary, stojaki, wioślarz i rower – wszystko, czego potrzeba, bez tłumu i kolejek do sprzętu.',
  // Pliki z src/assets/images/gallery/
  images: [
    { src: 'gallery/01.jpg', alt: 'Ćwiczenia brzucha na macie pod okiem trenera' },
    { src: 'gallery/02.jpg', alt: 'Pompki z asekuracją trenerki' },
    { src: 'gallery/03.jpg', alt: 'Wybór hantli ze stojaka' },
    { src: 'gallery/04.jpg', alt: 'Sztanga z czerwonymi talerzami przed martwym ciągiem' },
    { src: 'gallery/05.jpg', alt: 'Wiosłowanie hantlą w opadzie tułowia' },
    { src: 'gallery/06.jpg', alt: 'Zakładanie talerza na sztangę' },
  ],
};

/**
 * Źródła zdjęć (licencja Unsplash – darmowe użycie komercyjne, bez obowiązku podpisu,
 * ale podajemy autorów z szacunku i dla porządku). Wyświetlane w polityce prywatności i README.
 */
export const photoCredits = [
  { file: 'hero.jpg, about.jpg, gallery/01–02', author: 'Vitaly Gariev', href: 'https://unsplash.com/@silverkblack' },
  { file: 'gallery/03–06', author: 'Jakub Klucký', href: 'https://unsplash.com/@jakubklucky' },
];

export const faq = {
  number: '08',
  label: 'FAQ',
  title: 'Częste pytania',
  items: [
    {
      q: 'Nigdy nie ćwiczyłem/am. Czy to dla mnie?',
      a: 'Tak – większość osób zaczyna ode mnie po kilku latach przerwy albo od zera. Pierwsze tygodnie to nauka techniki i budowanie nawyku, nie walka o rekordy.',
    },
    {
      q: 'Ile razy w tygodniu trzeba trenować?',
      a: 'Najczęściej dwa lub trzy razy. Jeden trening ze mną plus jeden lub dwa samodzielne według planu to układ, który daje efekty i mieści się w grafiku.',
    },
    {
      q: 'Co, jeśli muszę odwołać trening?',
      a: 'Odwołanie do 12 godzin przed treningiem jest bezpłatne – przenosimy termin. Później trening przepada, chyba że uda się znaleźć zastępstwo w tym samym tygodniu.',
    },
    {
      q: 'Czy pomagasz z dietą?',
      a: 'Daję praktyczne wskazówki żywieniowe w ramach pakietów. Szczegółowe jadłospisy i problemy zdrowotne to zadanie dla dietetyka – mogę polecić sprawdzone osoby.',
    },
    {
      q: 'Mam kontuzję. Mogę trenować?',
      a: 'Często tak, ale najpierw potrzebna jest diagnoza fizjoterapeuty lub lekarza. Współpracuję z fizjoterapeutami i dopasowuję plan do ich zaleceń.',
    },
    {
      q: 'Jak wygląda plan online?',
      a: 'Dostajesz dostęp do aplikacji z planem i nagraniami ćwiczeń. Raz w tygodniu wysyłasz podsumowanie i filmiki z wybranych serii, a ja odpowiadam z korektami w ciągu 48 godzin.',
    },
  ],
};

export const contact = {
  number: '09',
  label: 'Kontakt',
  title: 'Napisz, od czego chcesz zacząć',
  text: 'Odpowiadam w ciągu jednego dnia roboczego. Wolisz porozmawiać? Zadzwoń albo napisz na WhatsAppie.',
  bookingLabel: 'Umów termin online',
  /**
   * Klucz PUBLICZNY Cloudflare Turnstile (Site Key) – jawny z założenia, trafia do HTML.
   * Klucz PRYWATNY (Secret Key) nigdy tu nie wpisuj – tylko w panelu Cloudflare.
   * Lokalnie można go nadpisać zmienną PUBLIC_TURNSTILE_SITE_KEY w pliku .env.
   */
  turnstileSiteKey: '0x4AAAAAAGbbXvXqqWN7F3JJ',
  mapButton: 'Otwórz w Google Maps',
  form: {
    // Lista usług w polu wyboru (bierze nazwy z oferty + opcja „nie wiem”).
    serviceOptions: [...offer.services.map((s) => s.name), 'Jeszcze nie wiem'],
    consent: 'Wyrażam zgodę na przetwarzanie moich danych w celu odpowiedzi na wiadomość, zgodnie z',
    consentLink: 'polityką prywatności',
    submit: 'Wyślij wiadomość',
    sending: 'Wysyłam…',
    success: 'Dziękuję! Wiadomość dotarła – odezwę się w ciągu jednego dnia roboczego.',
    error: 'Nie udało się wysłać wiadomości. Spróbuj ponownie albo zadzwoń.',
    turnstileNote: 'Formularz chroni Cloudflare Turnstile – bez ciasteczek śledzących.',
    /** Widoczne tylko, gdy site.demo.enabled = true. */
    demoNote: 'Formularz demonstracyjny – działa w pełni (walidacja, ochrona przed spamem), ale wiadomość nie jest nigdzie wysyłana.',
    // Strony pokazywane, gdy formularz wysłano bez JavaScriptu
    successPage: { title: 'Wiadomość wysłana', back: 'Wróć na stronę główną' },
    errorPage: {
      title: 'Coś poszło nie tak',
      text: 'Sprawdź, czy wszystkie pola są wypełnione, i spróbuj jeszcze raz. Możesz też po prostu zadzwonić.',
      back: 'Wróć do formularza',
    },
  },
};

export const footer = {
  tagline: 'Trening personalny na Mokotowie i online.',
  privacyLabel: 'Polityka prywatności',
};

/** Przyklejony pasek na dole ekranu (tylko telefon). */
export const stickyBar = {
  call: 'Zadzwoń',
  book: 'Umów konsultację',
};

export const notFound = {
  title: 'Tej strony nie ma',
  text: 'Link mógł się zmienić albo strona została usunięta. Wróć na stronę główną – tam jest wszystko, czego potrzebujesz.',
  back: 'Wróć na stronę główną',
};

/**
 * Polityka prywatności. Szablon – przy prawdziwym kliencie trzeba ją
 * dopasować (administrator, dostawcy usług) i najlepiej skonsultować z prawnikiem.
 */
export const privacy = {
  title: 'Polityka prywatności',
  updated: '30 listopada 2026',
  sections: [
    {
      heading: 'Kto jest administratorem danych',
      body: [
        `Administratorem danych jest ${site.business.name}${site.demo.enabled ? ' (firma fikcyjna, dane przykładowe)' : ''}, ${site.business.street}, ${site.business.postalCode} ${site.business.city}, NIP ${site.business.nip}, e-mail: ${site.business.email}.`,
      ],
    },
    {
      heading: 'Jakie dane zbieramy i po co',
      body: [
        'Jedyne dane, które zbiera ta strona, to dane wpisane w formularz kontaktowy: imię, adres e-mail lub numer telefonu, wybrana usługa i treść wiadomości. Używamy ich wyłącznie po to, żeby odpowiedzieć na Twoją wiadomość.',
        'Podstawą przetwarzania jest Twoja zgoda (art. 6 ust. 1 lit. a RODO), którą wyrażasz, zaznaczając pole w formularzu. Możesz ją w każdej chwili wycofać, pisząc na adres e-mail podany wyżej.',
      ],
    },
    {
      heading: 'Jak długo przechowujemy dane',
      body: [
        'Wiadomość przechowujemy w skrzynce e-mail do czasu zakończenia rozmowy, nie dłużej niż 12 miesięcy. Jeśli zostaniesz klientem, dane będą przetwarzane na podstawie umowy o świadczenie usług.',
      ],
    },
    {
      heading: 'Komu przekazujemy dane',
      body: [
        'Strona działa na infrastrukturze Cloudflare (hosting i ochrona formularza przed spamem – Cloudflare Turnstile). Wiadomości z formularza są dostarczane e-mailem przez usługę Resend. Te firmy przetwarzają dane wyłącznie na nasze zlecenie. Nie sprzedajemy ani nie udostępniamy danych w celach marketingowych.',
        'Ochrona przed spamem może tymczasowo przetwarzać adres IP i informacje techniczne o przeglądarce, żeby odróżnić człowieka od bota. Do ograniczania liczby wysyłek przechowujemy przez maksymalnie godzinę jednokierunkowy skrót (hash) adresu IP – nie da się z niego odtworzyć adresu.',
      ],
    },
    {
      heading: 'Ciasteczka i analityka',
      body: [
        'Ta strona nie używa ciasteczek śledzących, narzędzi analitycznych ani reklamowych. Mapa nie jest osadzona z Google – link „Otwórz w Google Maps” prowadzi do zewnętrznej strony dopiero po kliknięciu.',
      ],
    },
    {
      heading: 'Twoje prawa',
      body: [
        'Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia oraz wycofania zgody. Masz też prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych (PUODO).',
      ],
    },
  ],
};
