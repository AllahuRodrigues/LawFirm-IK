export const locales = ['pt', 'en'] as const;
export type Locale = (typeof locales)[number];

/** BCP 47 tags for the html element and for number and date formatting. */
export const languageTag: Record<Locale, string> = { pt: 'pt-MZ', en: 'en' };

export const areaKeys = ['commercial', 'banking', 'arbitration', 'employment', 'civil', 'property', 'criminal', 'administrative'] as const;
export type AreaKey = (typeof areaKeys)[number];

export type PageKey =
  | 'home'
  | 'firm'
  | 'partner'
  | 'areas'
  | `areas.${AreaKey}`
  | 'publications'
  | 'abroad'
  | 'careers'
  | 'contact'
  | 'consultation'
  | 'privacy'
  | 'legal';

/** One row per page. Navigation, metadata, hreflang and the sitemap follow it. */
const paths: Record<PageKey, Record<Locale, string>> = {
  home: { pt: '', en: '' },
  areas: { pt: 'areas-de-pratica', en: 'practice-areas' },
  'areas.commercial': { pt: 'areas-de-pratica/direito-comercial', en: 'practice-areas/commercial-law' },
  'areas.banking': { pt: 'areas-de-pratica/direito-bancario', en: 'practice-areas/banking-law' },
  'areas.arbitration': { pt: 'areas-de-pratica/arbitragem-e-mediacao', en: 'practice-areas/arbitration-and-mediation' },
  'areas.employment': { pt: 'areas-de-pratica/direito-laboral', en: 'practice-areas/employment-law' },
  'areas.civil': { pt: 'areas-de-pratica/direito-civil', en: 'practice-areas/civil-law' },
  'areas.property': { pt: 'areas-de-pratica/direito-imobiliario', en: 'practice-areas/property-law' },
  'areas.criminal': { pt: 'areas-de-pratica/direito-penal', en: 'practice-areas/criminal-law' },
  'areas.administrative': { pt: 'areas-de-pratica/direito-administrativo', en: 'practice-areas/administrative-law' },
  firm: { pt: 'sobre', en: 'about' },
  partner: { pt: 'equipa/ibraimo-kante', en: 'team/ibraimo-kante' },
  publications: { pt: 'publicacoes', en: 'publications' },
  abroad: { pt: 'clientes-no-estrangeiro', en: 'clients-abroad' },
  careers: { pt: 'carreiras', en: 'careers' },
  contact: { pt: 'contactos', en: 'contact' },
  consultation: { pt: 'pedir-consulta', en: 'request-a-consultation' },
  privacy: { pt: 'privacidade', en: 'privacy' },
  legal: { pt: 'informacao-legal', en: 'legal-information' },
};

export const pageKeys = Object.keys(paths) as PageKey[];
export const areaPage = (area: AreaKey): PageKey => `areas.${area}`;

export function href(locale: Locale, page: PageKey): string {
  const path = paths[page][locale];
  return path ? `/${locale}/${path}` : `/${locale}`;
}

export function resolvePage(locale: Locale, slug: string[] = []): PageKey | undefined {
  const path = slug.join('/');
  return pageKeys.find((key) => paths[key][locale] === path);
}

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'pt' ? 'en' : 'pt';
}

export function consultationHref(locale: Locale, area?: AreaKey): string {
  const base = href(locale, 'consultation');
  return area ? `${base}?area=${area}` : base;
}
