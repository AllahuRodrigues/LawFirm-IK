import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ContactLog } from '@/components/contact-log';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getContent } from '@/content';
import { areaKeys, areaPage, href, isLocale, locales, pageKeys, resolvePage, type Locale, type PageKey } from '@/lib/routes';
import { pageMetadata, structuredData } from '@/lib/seo';
import { PageMotion } from '@/motion/page-motion';
import { AreasView, AreaView } from '@/views/areas';
import { FirmView, PartnerView } from '@/views/firm';
import { HomeView } from '@/views/home';
import { AbroadView, CareersView, ConsultationView, ContactView, PublicationsView, TextView } from '@/views/info';

type Params = Promise<{ locale: string; slug?: string[] }>;

/** Every page is built ahead of time. Any other address is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => pageKeys.map((page) => ({ locale, slug: href(locale, page).split('/').slice(2) })));
}

async function readParams(params: Params): Promise<{ locale: Locale; page: PageKey }> {
  const { locale, slug } = await params;
  const page = isLocale(locale) ? resolvePage(locale, slug) : undefined;
  if (!isLocale(locale) || !page) notFound();
  return { locale, page };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, page } = await readParams(params);
  return pageMetadata(locale, page);
}

const views: Partial<Record<PageKey, (props: { locale: Locale }) => React.JSX.Element>> = {
  home: HomeView,
  firm: FirmView,
  partner: PartnerView,
  areas: AreasView,
  publications: PublicationsView,
  abroad: AbroadView,
  careers: CareersView,
  contact: ContactView,
  consultation: ConsultationView,
};

function View({ locale, page }: { locale: Locale; page: PageKey }) {
  const Known = views[page];
  if (Known) return <Known locale={locale} />;
  if (page === 'privacy' || page === 'legal') return <TextView locale={locale} page={page} />;
  const area = areaKeys.find((key) => page === areaPage(key));
  return area ? <AreaView locale={locale} area={area} /> : null;
}

export default async function Page({ params }: { params: Params }) {
  const { locale, page } = await readParams(params);
  const { common } = getContent(locale);
  return (
    <>
      <a href="#main" className="btn sr-only !absolute left-4 top-3 z-40 focus:not-sr-only focus:!px-5 focus:!py-2.5">
        {common.skip}
      </a>
      <SiteHeader locale={locale} page={page} />
      <PageMotion key={page} page={page}>
        <View locale={locale} page={page} />
      </PageMotion>
      <SiteFooter locale={locale} />
      <ContactLog page={href(locale, page)} label={common.contactReference} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(locale, page)).replaceAll('<', '\\u003c') }} />
    </>
  );
}
