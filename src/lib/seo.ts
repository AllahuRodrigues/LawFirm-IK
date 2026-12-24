import type { Metadata } from 'next';
import { getContent } from '@/content';
import { areaKeys, areaPage, href, languageTag, locales, type AreaKey, type Locale, type PageKey } from './routes';
import { mapsUrl, site } from './site';

const absolute = (path: string) => `${site.url}${path}`;
export const pageUrl = (locale: Locale, page: PageKey) => absolute(href(locale, page));

/** hreflang set for a page. Portuguese is the default for other languages. */
export function alternates(page: PageKey): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, pageUrl(locale, page)])),
    'x-default': pageUrl('pt', page),
  };
}

export function pageMetadata(locale: Locale, page: PageKey): Metadata {
  const { meta, home } = getContent(locale);
  const { title, description } = meta[page];
  const full = `${title} | ${site.name}`;
  const image = { url: `/og/${locale}.png`, width: 1200, height: 630, alt: `${site.name}. ${home.title}` };
  return {
    metadataBase: new URL(site.url),
    title: full,
    description,
    alternates: { canonical: pageUrl(locale, page), languages: alternates(page) },
    openGraph: {
      type: page === 'partner' ? 'profile' : 'website',
      siteName: site.name,
      title: full,
      description,
      url: pageUrl(locale, page),
      locale: locale === 'pt' ? 'pt_MZ' : 'en_GB',
      alternateLocale: locale === 'pt' ? 'en_GB' : 'pt_MZ',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: full, description, images: [image] },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: '/apple-touch-icon.png',
    },
    formatDetection: { telephone: false, email: false, address: false },
  };
}

const websiteId = `${site.url}/#website`;
const firmId = `${site.url}/#firm`;
const partnerId = `${site.url}/#ibraimo-kante`;

const bar = (locale: Locale) => ({
  '@type': 'Organization',
  name: locale === 'pt' ? 'Ordem dos Advogados de Moçambique' : 'Mozambique Bar Association',
  url: 'https://oam.org.mz',
});

function firm(locale: Locale) {
  const { areas, meta } = getContent(locale);
  const country = { '@type': 'Country', name: locale === 'pt' ? 'Moçambique' : 'Mozambique' };
  return {
    '@type': 'LegalService',
    '@id': firmId,
    name: site.name,
    legalName: site.legalName,
    alternateName: 'Ibraimo Kanté Advogados',
    description: meta.home.description,
    url: pageUrl(locale, 'home'),
    logo: absolute('/icon-512.png'),
    image: absolute(`/og/${locale}.png`),
    telephone: site.phone.e164,
    email: site.email,
    foundingDate: String(site.founded),
    founder: { '@id': partnerId },
    identifier: { '@type': 'PropertyValue', name: locale === 'pt' ? 'N.º de inscrição na Ordem dos Advogados' : 'Bar Association registration number', value: site.records.firm.number },
    memberOf: bar(locale),
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${site.address.street}, ${site.address.district}`,
      addressLocality: site.address.city,
      addressCountry: site.address.country,
    },
    hasMap: mapsUrl,
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '13:00' },
    ],
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: site.phone.e164, availableLanguage: ['pt', 'fr', 'en'] },
    areaServed: country,
    knowsLanguage: ['pt', 'fr', 'en'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: areas.title,
      itemListElement: areaKeys.map((key) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: areas.items[key].name, url: pageUrl(locale, areaPage(key)) } })),
    },
  };
}

function partner(locale: Locale) {
  const pt = locale === 'pt';
  return {
    '@type': 'Person',
    '@id': partnerId,
    name: site.partner,
    jobTitle: pt ? 'Advogado, sócio administrador' : 'Lawyer, managing partner',
    url: pageUrl(locale, 'partner'),
    worksFor: { '@id': firmId },
    memberOf: bar(locale),
    knowsLanguage: ['pt', 'fr', 'en'],
    alumniOf: { '@type': 'CollegeOrUniversity', name: pt ? 'Universidade Eduardo Mondlane' : 'Eduardo Mondlane University', url: 'https://www.uem.mz' },
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      name: pt ? `Carteira profissional de advogado n.º ${site.records.card.number}` : `Lawyer’s professional card no. ${site.records.card.number}`,
      recognizedBy: bar(locale),
    },
  };
}

function breadcrumbs(locale: Locale, page: PageKey) {
  const { common, areas } = getContent(locale);
  const trail: PageKey[] = page.startsWith('areas.') ? ['home', 'areas', page] : ['home', page];
  const name = (key: PageKey) => (key.startsWith('areas.') ? areas.items[key.slice('areas.'.length) as AreaKey].name : common.nav[key as keyof typeof common.nav]);
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((key, index) => ({ '@type': 'ListItem', position: index + 1, name: name(key), item: pageUrl(locale, key) })),
  };
}

const pageTypes: Partial<Record<PageKey, string>> = { firm: 'AboutPage', partner: 'ProfilePage', contact: 'ContactPage', areas: 'CollectionPage', publications: 'CollectionPage' };

/** Only describes what the page shows. No ratings: the site has no reviews. */
export function structuredData(locale: Locale, page: PageKey) {
  const { meta, areas } = getContent(locale);
  const { title, description } = meta[page];
  const graph: object[] = [
    {
      '@type': pageTypes[page] ?? 'WebPage',
      '@id': pageUrl(locale, page),
      url: pageUrl(locale, page),
      name: title,
      description,
      inLanguage: languageTag[locale],
      about: { '@id': page === 'partner' ? partnerId : firmId },
      ...(page === 'partner' && { mainEntity: { '@id': partnerId } }),
      isPartOf: { '@id': websiteId },
    },
    { '@type': 'WebSite', '@id': websiteId, name: site.name, url: site.url, inLanguage: Object.values(languageTag), publisher: { '@id': firmId } },
    firm(locale),
    partner(locale),
  ];
  if (page !== 'home') graph.push(breadcrumbs(locale, page));

  const area = areaKeys.find((key) => page === areaPage(key));
  if (area) {
    const { name, lead } = areas.items[area];
    graph.push({ '@type': 'Service', name, description: lead, serviceType: name, provider: { '@id': firmId }, areaServed: { '@type': 'Country', name: locale === 'pt' ? 'Moçambique' : 'Mozambique' }, url: pageUrl(locale, page) });
  }
  if (page === 'publications') {
    // In both languages this is the Portuguese article, as it was printed.
    const { article } = getContent('pt').publications;
    graph.push({ '@type': 'Article', headline: article.title, author: { '@id': partnerId }, datePublished: '2024-09', inLanguage: 'pt-MZ', isPartOf: { '@type': 'Periodical', name: article.where }, abstract: article.quote });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
