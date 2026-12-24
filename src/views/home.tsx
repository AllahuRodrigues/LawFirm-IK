import Link from 'next/link';
import { AreaList } from '@/components/area-list';
import { Clock } from '@/components/clocks';
import { LinkButton } from '@/components/link-button';
import { PortraitWall } from '@/components/portrait-wall';
import { Screen } from '@/components/screen';
import { facade, facadeSize, fins, finsSize, UNIT } from '@/components/screens';
import { ContactBand, Records, Section } from '@/components/sections';
import { getContent } from '@/content';
import office from '@/images/ibraimo-kante-escritorio.jpg';
import { areaKeys, areaPage, consultationHref, href, type Locale } from '@/lib/routes';
import { site } from '@/lib/site';

const cities = [
  { key: 'maputo', zone: 'Africa/Maputo' },
  { key: 'lisbon', zone: 'Europe/Lisbon' },
  { key: 'luanda', zone: 'Africa/Luanda' },
  { key: 'nairobi', zone: 'Africa/Nairobi' },
] as const;

export function HomeView({ locale }: { locale: Locale }) {
  const { home, common, areas, publications } = getContent(locale);
  return (
    <>
      <section className="flex flex-col bg-wall lg:grid lg:min-h-[min(calc(100svh-var(--header)),56rem)] lg:grid-cols-[minmax(0,12fr)_minmax(0,8fr)]">
        <div className="h-[31svh] min-h-[12rem] lg:order-2 lg:h-auto">
          <div className="relative h-full">
            <Screen first {...facadeSize} fields={facade} fit="xMidYMin slice" className="absolute inset-0" />
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="relative hidden min-h-[4.5rem] flex-1 lg:block">
            <Screen first {...finsSize} fields={fins} fit="xMinYMax slice" className="absolute inset-0" />
          </div>
          <div className="flex flex-col justify-between bg-paper pb-10 pt-8 lg:py-[clamp(1.75rem,5svh,3.5rem)]">
            <div className="page lg:mr-0 lg:max-w-[57.6rem] lg:pr-10">
              <p className="text-small text-muted">
                <Clock zone={site.timeZone} text={home.clock} />
              </p>
              <h1 className="mt-4 text-[length:var(--text-hero)] leading-[0.98] tracking-[-0.04em] lg:mt-[clamp(1rem,3svh,1.5rem)]">{home.title}</h1>
              <p className="mt-6 max-w-[38rem] text-lead lg:mt-[clamp(1.25rem,3.5svh,2rem)]">{home.lead}</p>
              <div className="mt-8 flex flex-wrap gap-3 lg:mt-[clamp(1.25rem,3.5svh,2rem)]">
                <LinkButton href={consultationHref(locale)} arrow>
                  {common.consult}
                </LinkButton>
                <LinkButton href={href(locale, 'areas')} look="line">
                  {common.nav.areas}
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-28">
        <div className="page">
          <div className="split mb-10 items-end lg:mb-14">
            <h2 data-lines className="text-title lg:col-span-1">
              {home.areas.title}
            </h2>
            <p className="prose-width text-lead">{home.areas.text}</p>
          </div>
          <AreaList items={areaKeys.map((area) => ({ area, href: href(locale, areaPage(area)), name: areas.items[area].name, short: areas.items[area].short }))} />
        </div>
      </section>

      <section className="bg-wall lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="page flex flex-col justify-end py-14 lg:mr-0 lg:max-w-[37rem] lg:py-20 lg:pr-12">
          <h2 data-lines className="text-title">
            {home.partner.title}
          </h2>
          <p className="mt-5 text-lead">{home.partner.text}</p>
          <p className="mt-6">
            <Link href={href(locale, 'partner')} className="link inline-flex min-h-[2.75rem] items-center font-medium">
              {home.partner.link}
            </Link>
          </p>
        </div>
        <PortraitWall image={office} alt={home.partner.photo} sizes="(min-width: 64rem) 62vw, 100vw" className="aspect-[4/3] object-[58%_30%] lg:aspect-[3/2]" />
      </section>

      <Section title={home.records.title} aside={<p>{home.records.text}</p>}>
        <Records locale={locale} />
      </Section>

      <section className="bg-lit py-16 lg:py-24">
        <div className="page split">
          <h2 data-lines className="text-title">
            {home.publications.title}
          </h2>
          <div>
            <article>
              <p className="text-small text-muted">
                {publications.article.where}, {publications.article.date}
              </p>
              <h3 className="mt-2 max-w-[44rem] text-[clamp(1.7rem,1.2rem+2vw,2.9rem)] leading-[1.08] tracking-[-0.03em]">{publications.article.title}</h3>
              <blockquote className="prose-width mt-6 border-l-4 border-acacia pl-5">{publications.article.quote}</blockquote>
            </article>
            <p className="mt-8">
              <Link href={href(locale, 'publications')} className="link inline-flex min-h-[2.75rem] items-center font-medium">
                {home.publications.link}
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="page split">
          <div>
            <h2 data-lines className="text-title">
              {home.abroad.title}
            </h2>
            <p className="mt-4 max-w-[26rem]">{home.abroad.text}</p>
            <p className="mt-4">
              <Link href={href(locale, 'abroad')} className="link inline-flex min-h-[2.75rem] items-center font-medium">
                {home.abroad.link}
              </Link>
            </p>
          </div>
          <CityWindows locale={locale} />
        </div>
      </section>

      <ContactBand locale={locale} />
    </>
  );
}

/** One window for each city, lit by the hour it is there. */
function CityWindows({ locale }: { locale: Locale }) {
  const { home } = getContent(locale);
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-0">
      {cities.map(({ key, zone }) => (
        <li key={key}>
          <div className="aspect-[3/5]">
            <Screen
              still
              zone={zone}
              width={3 * UNIT}
              height={5 * UNIT}
              fields={[{ x: 0, y: 0, w: 3, h: 5, cw: 3, ch: 5, gap: 1, gapY: 0.9, depth: 52, shape: 'arch', red: key === 'maputo' ? ['0,0'] : [] }]}
            />
          </div>
          <p className="mt-3 text-sub font-medium">
            <Clock zone={zone} />
          </p>
          <p className="text-muted">{home.abroad.cities[key]}</p>
        </li>
      ))}
    </ul>
  );
}
