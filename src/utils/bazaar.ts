export type KaiserschmarrnSizeId = 'klein' | 'gross';
export type KaiserschmarrnToppingId = 'puderzucker' | 'apfelmus' | 'zwetschgen';
export type RaisinChoice = 'ohne' | 'mit';

export type PrintCategory = 'alle' | 'deko' | 'alltag';
export type PrintItemCategory = Exclude<PrintCategory, 'alle'>;

export interface PrintProduct {
  id: string;
  name: string;
  category: PrintItemCategory;
  description: string;
  priceCents: number;
  stockCount: number;
  colors: string[];
  printTimeLabel: string;
  makerName: string;
  imageUrl: string;
  isPublic: boolean;
  isStarterPreview?: boolean;
}

export interface SiteSettings {
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  eventDate: string;
  eventDateLong: string;
  eventLocation: string;
  eventLocationFull: string;
  teamName: string;
  makersLabel: string;
  openingHours: string;
  paymentNote: string;
  kaiserschmarrnTitle: string;
  kaiserschmarrnDescription: string;
  kaiserschmarrnSmallPriceCents: number;
  kaiserschmarrnLargePriceCents: number;
  kaiserschmarrnToppingPriceCents: number;
  kaiserschmarrnAllergenNote: string;
  kaiserschmarrnFreshNote: string;
  printsTitle: string;
  printsDescription: string;
  infoTitle: string;
  infoDescription: string;
}

export interface SiteSettingsFormInput {
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  eventDate: string;
  eventDateLong: string;
  eventLocation: string;
  eventLocationFull: string;
  teamName: string;
  makersLabel: string;
  openingHours: string;
  paymentNote: string;
  kaiserschmarrnTitle: string;
  kaiserschmarrnDescription: string;
  kaiserschmarrnSmallPriceEuro: string;
  kaiserschmarrnLargePriceEuro: string;
  kaiserschmarrnToppingPriceEuro: string;
  kaiserschmarrnAllergenNote: string;
  kaiserschmarrnFreshNote: string;
  printsTitle: string;
  printsDescription: string;
  infoTitle: string;
  infoDescription: string;
}

export interface AdminRecord {
  id: string;
  email: string;
  displayName: string;
  addedBy: string;
  isPrimary?: boolean;
}

export interface PrintFormInput {
  name: string;
  category: PrintItemCategory;
  description: string;
  priceEuroText: string;
  stockCountText: string;
  colorsText: string;
  printTimeLabel: string;
  makerName: string;
  imageUrl: string;
}

export interface ValidatedPrintPayload {
  name: string;
  category: PrintItemCategory;
  description: string;
  priceCents: number;
  stockCount: number;
  colors: string[];
  printTimeLabel: string;
  makerName: string;
  imageUrl: string;
  isPublic: boolean;
}

export interface PrintFormValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof PrintFormInput, string>>;
  payload?: ValidatedPrintPayload;
}

export interface SiteSettingsValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof SiteSettingsFormInput, string>>;
  payload?: SiteSettings & { isPublic: true };
}

export interface AdminFormValidationResult {
  valid: boolean;
  errors: {
    email?: string;
    displayName?: string;
  };
  normalized?: {
    id: string;
    email: string;
    displayName: string;
  };
}

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const PRINT_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  DESC_MIN: 5,
  DESC_MAX: 400,
  PRICE_MIN_CENTS: 50,
  PRICE_MAX_CENTS: 20000,
  STOCK_MIN: 0,
  STOCK_MAX: 999,
  COLORS_MIN: 1,
  COLORS_MAX: 8,
  COLOR_LABEL_MAX: 40,
  TIME_MIN: 2,
  TIME_MAX: 40,
  MAKER_MIN: 2,
  MAKER_MAX: 60,
  IMAGE_URL_MAX: 500,
  IMAGE_URL_PATTERN: /^(|https:\/\/.+|\/src\/assets\/images\/.+)$/,
} as const;

export const ADMIN_LIMITS = {
  EMAIL_MIN: 5,
  EMAIL_MAX: 160,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  NAME_MIN: 2,
  NAME_MAX: 60,
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroKicker: '23. Dezember · SGG Niederaltaich · Klasse 9c',
  heroTitle: 'Weihnachtsbasar der 9c: Kaiserschmarrn & 3D-Druck.',
  heroSubtitle:
    'Am letzten Schultag vor den Ferien gibt es an unserem Stand am St.-Gotthard-Gymnasium Niederaltaich frisch karamellisierten Kaiserschmarrn aus der Pfanne — dazu handgefertigte 3D-Druck-Unikate von Bastian und Constantin.',
  eventDate: '23. Dezember',
  eventDateLong: 'Mittwoch, 23. Dezember',
  eventLocation: 'SGG Niederaltaich',
  eventLocationFull: 'St.-Gotthard-Gymnasium Niederaltaich (Stand 9c)',
  teamName: 'Klasse 9c',
  makersLabel: 'Bastian & Constantin',
  openingHours: '09:30 – 13:30 Uhr (alle Pausen & mittags)',
  paymentNote: 'Barzahlung am Stand · 100 % für die Klassenkasse der 9c',
  kaiserschmarrnTitle: 'Frischer Kaiserschmarrn der Klasse 9c',
  kaiserschmarrnDescription:
    'Wir backen laufend kleine Chargen direkt am Stand — luftig, goldbraun karamellisiert und heiß serviert. Einfach am 23.12. in der Pause vorbeikommen und frisch mitnehmen.',
  kaiserschmarrnSmallPriceCents: 350,
  kaiserschmarrnLargePriceCents: 500,
  kaiserschmarrnToppingPriceCents: 50,
  kaiserschmarrnAllergenNote:
    'Vegetarisch · Enthält Weizenmehl (Gluten), Milch und Ei.',
  kaiserschmarrnFreshNote:
    'Puderzucker immer inklusive, Rosinen nur auf Wunsch.',
  printsTitle: '3D-Gedrucktes von Bastian & Constantin',
  printsDescription:
    'Alle Teile werden in kleinen Stückzahlen sauber gedruckt und von Hand kontrolliert — direkt am 23.12. am Stand der 9c erhältlich, solange der Vorrat reicht.',
  infoTitle: 'Wann & wo ihr uns findet',
  infoDescription:
    'Kommt am letzten Schultag vor den Weihnachtsferien einfach direkt am Stand der Klasse 9c vorbei — kein Anmelden, kein Vorbestellen, einfach frisch genießen und stöbern.',
};

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_kaiserschmarrn_bazaar_1796648674326.jpg',
  alt: 'Frisch karamellisierter Kaiserschmarrn mit Puderzucker in einer gusseisernen Pfanne neben einer Schale Apfelmus',
};

export const PRESET_PRINT_IMAGES = [
  {
    label: 'Stern-Teelichthalter',
    url: '/src/assets/images/print_christmas_star_1796648676145.jpg',
  },
  {
    label: 'Christbaum-Anhänger',
    url: '/src/assets/images/print_tree_ornaments_1796648674891.jpg',
  },
  {
    label: 'Fidget-Stern & Schneeflocke',
    url: '/src/assets/images/print_fidget_snowflake_1796648676734.jpg',
  },
  {
    label: 'Tannen-Anhänger & Chip',
    url: '/src/assets/images/print_keychain_chip_1796648671213.jpg',
  },
];

export const STARTER_PRINT_PRODUCTS: PrintProduct[] = [
  {
    id: 'stern-teelicht',
    name: 'Stern-Teelichthalter',
    category: 'deko',
    description:
      'Geometrischer Weihnachtsstern aus mattem PLA-Filament für LED-Teelichter. Wirft feine Sternmuster auf Tisch und Fensterbank.',
    priceCents: 600,
    stockCount: 8,
    colors: ['Schneeweiß & Gold', 'Tannengrün', 'Gold-Seide'],
    printTimeLabel: '3,5 Std. Druckzeit',
    makerName: 'Bastian & Constantin',
    imageUrl: '/src/assets/images/print_christmas_star_1796648676145.jpg',
    isPublic: true,
    isStarterPreview: true,
  },
  {
    id: 'baum-anhaenger-set',
    name: 'Christbaum-Anhänger (3er-Set)',
    category: 'deko',
    description:
      'Drei gedrehte Spiral- und Origami-Tannenbäume inklusive Naturkordel zum Aufhängen am Christbaum oder an Geschenken.',
    priceCents: 450,
    stockCount: 12,
    colors: ['Farbmix (Grün, Gold, Weiß)', 'Tannengrün', 'Schneeweiß'],
    printTimeLabel: '2 Std. Druckzeit',
    makerName: 'Bastian & Constantin',
    imageUrl: '/src/assets/images/print_tree_ornaments_1796648674891.jpg',
    isPublic: true,
    isStarterPreview: true,
  },
  {
    id: 'fidget-schneeflocke',
    name: 'Fidget-Stern & Schneeflocke',
    category: 'alltag',
    description:
      'In einem Stück beweglich gedruckter Fidget-Stern oder Gelenk-Schneeflocke — robust, handlich und beliebt als kleines Wichtelgeschenk.',
    priceCents: 350,
    stockCount: 15,
    colors: ['Tannengrün', 'Schneeweiß', 'Gold-Seide'],
    printTimeLabel: '1,5 Std. Druckzeit',
    makerName: 'Bastian & Constantin',
    imageUrl: '/src/assets/images/print_fidget_snowflake_1796648676734.jpg',
    isPublic: true,
    isStarterPreview: true,
  },
  {
    id: 'einkaufschip-anhaenger',
    name: 'Tannen-Anhänger & Einkaufschip',
    category: 'alltag',
    description:
      'Praktisches Doppel für den Schlüsselbund: geometrischer Mini-Tannenbaum oder passgenauer Einkaufswagen-Chip mit stabilem Metallring.',
    priceCents: 250,
    stockCount: 20,
    colors: ['Tannengrün', 'Anthrazit', 'Gold-Seide'],
    printTimeLabel: '45 Min. Druckzeit',
    makerName: 'Bastian & Constantin',
    imageUrl: '/src/assets/images/print_keychain_chip_1796648671213.jpg',
    isPublic: true,
    isStarterPreview: true,
  },
];

export function getCategoryLabel(category: PrintItemCategory): string {
  return category === 'deko' ? 'Weihnachtsdeko' : 'Alltag & Geschenk';
}

export function formatEuro(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
  const euros = (safeCents / 100).toFixed(2).replace('.', ',');
  return `${euros} €`;
}

export function formatCentsForInput(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
  return (safeCents / 100).toFixed(2).replace('.', ',');
}

export function formatStockLabel(stockCount: number): string {
  const safe = clampStockCount(stockCount);
  if (safe === 0) return 'Ausverkauft';
  if (safe === 1) return 'Noch 1 Stück';
  return `Noch ${safe} Stück`;
}

export function clampStockCount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(PRINT_LIMITS.STOCK_MIN, Math.min(PRINT_LIMITS.STOCK_MAX, Math.round(value)));
}

export function calculateKaiserschmarrnPriceCents(
  sizeId: KaiserschmarrnSizeId,
  toppingId: KaiserschmarrnToppingId,
  settings: Pick<
    SiteSettings,
    'kaiserschmarrnSmallPriceCents' | 'kaiserschmarrnLargePriceCents' | 'kaiserschmarrnToppingPriceCents'
  > = DEFAULT_SITE_SETTINGS
): number {
  const baseCents =
    sizeId === 'klein'
      ? settings.kaiserschmarrnSmallPriceCents
      : settings.kaiserschmarrnLargePriceCents;
  const extraCents = toppingId === 'puderzucker' ? 0 : settings.kaiserschmarrnToppingPriceCents;
  return baseCents + extraCents;
}

export function filterPrintProducts(
  products: PrintProduct[],
  category: PrintCategory
): PrintProduct[] {
  if (category === 'alle') {
    return products;
  }
  return products.filter((item) => item.category === category);
}

export function emailToAdminId(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')
    .slice(0, 128);
}

export function createPrintDocId(name: string, uniqueToken: string = String(Date.now())): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[äÄ]/g, 'ae')
    .replace(/[öÖ]/g, 'oe')
    .replace(/[üÜ]/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const safeSuffix = uniqueToken.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || '1';
  const base = slug || 'druck';
  return `${base}-${safeSuffix}`.slice(0, 128);
}

export function parseEuroInputToCents(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s*€\s*$/, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }
  const value = Number.parseFloat(cleaned);
  if (!Number.isFinite(value)) {
    return null;
  }
  return Math.round(value * 100);
}

export function parseStockInput(raw: string): number | null {
  const cleaned = raw.trim();
  if (!/^\d+$/.test(cleaned)) {
    return null;
  }
  const value = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(value) || value < PRINT_LIMITS.STOCK_MIN || value > PRINT_LIMITS.STOCK_MAX) {
    return null;
  }
  return value;
}

export function parseColorsInput(raw: string): string[] {
  const seen = new Set<string>();
  const colors: string[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim().slice(0, PRINT_LIMITS.COLOR_LABEL_MAX);
    if (trimmed.length > 0 && !seen.has(trimmed.toLowerCase())) {
      seen.add(trimmed.toLowerCase());
      colors.push(trimmed);
    }
    if (colors.length >= PRINT_LIMITS.COLORS_MAX) {
      break;
    }
  }
  return colors;
}

export function validatePrintForm(input: PrintFormInput): PrintFormValidationResult {
  const errors: Partial<Record<keyof PrintFormInput, string>> = {};

  const name = input.name.trim();
  if (name.length < PRINT_LIMITS.NAME_MIN || name.length > PRINT_LIMITS.NAME_MAX) {
    errors.name = `Name muss zwischen ${PRINT_LIMITS.NAME_MIN} und ${PRINT_LIMITS.NAME_MAX} Zeichen lang sein.`;
  }

  const description = input.description.trim();
  if (description.length < PRINT_LIMITS.DESC_MIN || description.length > PRINT_LIMITS.DESC_MAX) {
    errors.description = `Beschreibung muss zwischen ${PRINT_LIMITS.DESC_MIN} und ${PRINT_LIMITS.DESC_MAX} Zeichen lang sein.`;
  }

  const priceCents = parseEuroInputToCents(input.priceEuroText);
  if (
    priceCents === null ||
    priceCents < PRINT_LIMITS.PRICE_MIN_CENTS ||
    priceCents > PRINT_LIMITS.PRICE_MAX_CENTS
  ) {
    errors.priceEuroText = 'Bitte einen gültigen Preis zwischen 0,50 € und 200,00 € eingeben (z. B. 4,50).';
  }

  const stockCount = parseStockInput(input.stockCountText);
  if (stockCount === null) {
    errors.stockCountText = 'Bitte eine ganze Zahl zwischen 0 und 999 angeben.';
  }

  const colors = parseColorsInput(input.colorsText);
  if (colors.length < PRINT_LIMITS.COLORS_MIN) {
    errors.colorsText = 'Bitte mindestens eine Farbe angeben (z. B. Tannengrün, Gold-Seide).';
  }

  const printTimeLabel = input.printTimeLabel.trim();
  if (
    printTimeLabel.length < PRINT_LIMITS.TIME_MIN ||
    printTimeLabel.length > PRINT_LIMITS.TIME_MAX
  ) {
    errors.printTimeLabel = 'Bitte Druckzeit angeben (z. B. 2 Std. Druckzeit).';
  }

  const makerName = input.makerName.trim();
  if (makerName.length < PRINT_LIMITS.MAKER_MIN || makerName.length > PRINT_LIMITS.MAKER_MAX) {
    errors.makerName = 'Bitte angeben, wer das Stück druckt (z. B. Bastian & Constantin).';
  }

  const imageUrl = input.imageUrl.trim();
  if (
    imageUrl.length > PRINT_LIMITS.IMAGE_URL_MAX ||
    !PRINT_LIMITS.IMAGE_URL_PATTERN.test(imageUrl)
  ) {
    errors.imageUrl =
      'Bild-Link muss mit https:// beginnen, ein Studio-Foto sein oder leer bleiben.';
  }

  if (Object.keys(errors).length > 0 || priceCents === null || stockCount === null) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    payload: {
      name,
      category: input.category,
      description,
      priceCents,
      stockCount,
      colors,
      printTimeLabel,
      makerName,
      imageUrl,
      isPublic: true,
    },
  };
}

export function siteSettingsToFormInput(settings: SiteSettings): SiteSettingsFormInput {
  return {
    heroKicker: settings.heroKicker,
    heroTitle: settings.heroTitle,
    heroSubtitle: settings.heroSubtitle,
    eventDate: settings.eventDate,
    eventDateLong: settings.eventDateLong,
    eventLocation: settings.eventLocation,
    eventLocationFull: settings.eventLocationFull,
    teamName: settings.teamName,
    makersLabel: settings.makersLabel,
    openingHours: settings.openingHours,
    paymentNote: settings.paymentNote,
    kaiserschmarrnTitle: settings.kaiserschmarrnTitle,
    kaiserschmarrnDescription: settings.kaiserschmarrnDescription,
    kaiserschmarrnSmallPriceEuro: formatCentsForInput(settings.kaiserschmarrnSmallPriceCents),
    kaiserschmarrnLargePriceEuro: formatCentsForInput(settings.kaiserschmarrnLargePriceCents),
    kaiserschmarrnToppingPriceEuro: formatCentsForInput(settings.kaiserschmarrnToppingPriceCents),
    kaiserschmarrnAllergenNote: settings.kaiserschmarrnAllergenNote,
    kaiserschmarrnFreshNote: settings.kaiserschmarrnFreshNote,
    printsTitle: settings.printsTitle,
    printsDescription: settings.printsDescription,
    infoTitle: settings.infoTitle,
    infoDescription: settings.infoDescription,
  };
}

export function validateSiteSettingsForm(
  input: SiteSettingsFormInput
): SiteSettingsValidationResult {
  const errors: Partial<Record<keyof SiteSettingsFormInput, string>> = {};

  function checkText(
    key: keyof SiteSettingsFormInput,
    min: number,
    max: number,
    label: string
  ): string {
    const val = input[key].trim();
    if (val.length < min || val.length > max) {
      errors[key] = `${label} muss zwischen ${min} und ${max} Zeichen lang sein.`;
    }
    return val;
  }

  const heroKicker = checkText('heroKicker', 2, 120, 'Kopfzeile');
  const heroTitle = checkText('heroTitle', 2, 140, 'Hauptüberschrift');
  const heroSubtitle = checkText('heroSubtitle', 5, 400, 'Einleitungstext');
  const eventDate = checkText('eventDate', 2, 60, 'Datum (kurz)');
  const eventDateLong = checkText('eventDateLong', 2, 80, 'Datum (lang)');
  const eventLocation = checkText('eventLocation', 2, 80, 'Ort (kurz)');
  const eventLocationFull = checkText('eventLocationFull', 2, 120, 'Standort (voll)');
  const teamName = checkText('teamName', 2, 60, 'Stand-Team');
  const makersLabel = checkText('makersLabel', 2, 80, '3D-Druck-Team');
  const openingHours = checkText('openingHours', 2, 100, 'Verkaufszeiten');
  const paymentNote = checkText('paymentNote', 2, 160, 'Bezahlung & Erlös');
  const kaiserschmarrnTitle = checkText('kaiserschmarrnTitle', 2, 100, 'Kaiserschmarrn-Titel');
  const kaiserschmarrnDescription = checkText(
    'kaiserschmarrnDescription',
    5,
    400,
    'Kaiserschmarrn-Text'
  );
  const kaiserschmarrnAllergenNote = checkText('kaiserschmarrnAllergenNote', 2, 200, 'Zutaten-Hinweis');
  const kaiserschmarrnFreshNote = checkText('kaiserschmarrnFreshNote', 2, 200, 'Frische-Hinweis');
  const printsTitle = checkText('printsTitle', 2, 100, '3D-Druck-Titel');
  const printsDescription = checkText('printsDescription', 5, 400, '3D-Druck-Text');
  const infoTitle = checkText('infoTitle', 2, 100, 'Info-Titel');
  const infoDescription = checkText('infoDescription', 5, 400, 'Info-Text');

  const smallCents = parseEuroInputToCents(input.kaiserschmarrnSmallPriceEuro);
  if (smallCents === null || smallCents < 50 || smallCents > 20000) {
    errors.kaiserschmarrnSmallPriceEuro = 'Gültigen Preis (0,50 € – 200,00 €) angeben.';
  }

  const largeCents = parseEuroInputToCents(input.kaiserschmarrnLargePriceEuro);
  if (largeCents === null || largeCents < 50 || largeCents > 20000) {
    errors.kaiserschmarrnLargePriceEuro = 'Gültigen Preis (0,50 € – 200,00 €) angeben.';
  }

  const toppingCents = parseEuroInputToCents(input.kaiserschmarrnToppingPriceEuro);
  if (toppingCents === null || toppingCents < 0 || toppingCents > 10000) {
    errors.kaiserschmarrnToppingPriceEuro = 'Gültigen Aufpreis (0,00 € – 100,00 €) angeben.';
  }

  if (
    Object.keys(errors).length > 0 ||
    smallCents === null ||
    largeCents === null ||
    toppingCents === null
  ) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    payload: {
      heroKicker,
      heroTitle,
      heroSubtitle,
      eventDate,
      eventDateLong,
      eventLocation,
      eventLocationFull,
      teamName,
      makersLabel,
      openingHours,
      paymentNote,
      kaiserschmarrnTitle,
      kaiserschmarrnDescription,
      kaiserschmarrnSmallPriceCents: smallCents,
      kaiserschmarrnLargePriceCents: largeCents,
      kaiserschmarrnToppingPriceCents: toppingCents,
      kaiserschmarrnAllergenNote,
      kaiserschmarrnFreshNote,
      printsTitle,
      printsDescription,
      infoTitle,
      infoDescription,
      isPublic: true,
    },
  };
}

export function mergeSiteSettings(raw: Record<string, unknown> | undefined): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS;
  const pickStr = (key: keyof SiteSettings, fallback: string) =>
    typeof raw[key] === 'string' && raw[key].trim().length > 0 ? String(raw[key]) : fallback;
  const pickInt = (key: keyof SiteSettings, fallback: number, min: number) =>
    typeof raw[key] === 'number' && Number.isFinite(raw[key]) && raw[key] >= min
      ? Math.round(raw[key])
      : fallback;

  return {
    heroKicker: pickStr('heroKicker', DEFAULT_SITE_SETTINGS.heroKicker),
    heroTitle: pickStr('heroTitle', DEFAULT_SITE_SETTINGS.heroTitle),
    heroSubtitle: pickStr('heroSubtitle', DEFAULT_SITE_SETTINGS.heroSubtitle),
    eventDate: pickStr('eventDate', DEFAULT_SITE_SETTINGS.eventDate),
    eventDateLong: pickStr('eventDateLong', DEFAULT_SITE_SETTINGS.eventDateLong),
    eventLocation: pickStr('eventLocation', DEFAULT_SITE_SETTINGS.eventLocation),
    eventLocationFull: pickStr('eventLocationFull', DEFAULT_SITE_SETTINGS.eventLocationFull),
    teamName: pickStr('teamName', DEFAULT_SITE_SETTINGS.teamName),
    makersLabel: pickStr('makersLabel', DEFAULT_SITE_SETTINGS.makersLabel),
    openingHours: pickStr('openingHours', DEFAULT_SITE_SETTINGS.openingHours),
    paymentNote: pickStr('paymentNote', DEFAULT_SITE_SETTINGS.paymentNote),
    kaiserschmarrnTitle: pickStr('kaiserschmarrnTitle', DEFAULT_SITE_SETTINGS.kaiserschmarrnTitle),
    kaiserschmarrnDescription: pickStr(
      'kaiserschmarrnDescription',
      DEFAULT_SITE_SETTINGS.kaiserschmarrnDescription
    ),
    kaiserschmarrnSmallPriceCents: pickInt(
      'kaiserschmarrnSmallPriceCents',
      DEFAULT_SITE_SETTINGS.kaiserschmarrnSmallPriceCents,
      50
    ),
    kaiserschmarrnLargePriceCents: pickInt(
      'kaiserschmarrnLargePriceCents',
      DEFAULT_SITE_SETTINGS.kaiserschmarrnLargePriceCents,
      50
    ),
    kaiserschmarrnToppingPriceCents: pickInt(
      'kaiserschmarrnToppingPriceCents',
      DEFAULT_SITE_SETTINGS.kaiserschmarrnToppingPriceCents,
      0
    ),
    kaiserschmarrnAllergenNote: pickStr(
      'kaiserschmarrnAllergenNote',
      DEFAULT_SITE_SETTINGS.kaiserschmarrnAllergenNote
    ),
    kaiserschmarrnFreshNote: pickStr(
      'kaiserschmarrnFreshNote',
      DEFAULT_SITE_SETTINGS.kaiserschmarrnFreshNote
    ),
    printsTitle: pickStr('printsTitle', DEFAULT_SITE_SETTINGS.printsTitle),
    printsDescription: pickStr('printsDescription', DEFAULT_SITE_SETTINGS.printsDescription),
    infoTitle: pickStr('infoTitle', DEFAULT_SITE_SETTINGS.infoTitle),
    infoDescription: pickStr('infoDescription', DEFAULT_SITE_SETTINGS.infoDescription),
  };
}

export function validateAdminForm(
  emailRaw: string,
  displayNameRaw: string
): AdminFormValidationResult {
  const errors: AdminFormValidationResult['errors'] = {};
  const email = emailRaw.trim().toLowerCase();
  const displayName = displayNameRaw.trim();

  if (
    email.length < ADMIN_LIMITS.EMAIL_MIN ||
    email.length > ADMIN_LIMITS.EMAIL_MAX ||
    !ADMIN_LIMITS.EMAIL_PATTERN.test(email)
  ) {
    errors.email = 'Bitte eine gültige Google-E-Mail-Adresse eingeben.';
  }

  if (displayName.length < ADMIN_LIMITS.NAME_MIN || displayName.length > ADMIN_LIMITS.NAME_MAX) {
    errors.displayName = 'Bitte einen Namen angeben (z. B. Bastian).';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    normalized: {
      id: emailToAdminId(email),
      email,
      displayName,
    },
  };
}
