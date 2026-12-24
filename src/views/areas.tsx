import { AreaList } from '@/components/area-list';
import { LinkButton } from '@/components/link-button';
import { ContactBand, OtherAreas, PageHeader, PlainList, Section } from '@/components/sections';
import { getContent } from '@/content';
import { laws } from '@/content/laws';
import { areaKeys, areaPage, consultationHref, href, type AreaKey, type Locale } from '@/lib/routes';

export function AreasView({ locale }: { locale: Locale }) {
  const { areas } = getContent(locale);
  return (
    <>
      <PageHeader title={areas.title} lead={<p>{areas.lead}</p>} area="commercial" red={['3,1']} />
      <section className="bg-lit py-16 lg:py-24">
        <div className="page">
          <AreaList items={areaKeys.map((area) => ({ area, href: href(locale, areaPage(area)), name: areas.items[area].name, short: areas.items[area].short }))} />
        </div>
      </section>
      <ContactBand locale={locale} />
    </>
  );
}

const reds: Record<AreaKey, string[]> = {
  commercial: ['5,2', '2,4'],
  banking: ['9,1'],
  arbitration: ['4,1'],
  employment: ['1,3'],
  civil: ['5,1'],
  property: ['2,3', '6,1'],
  criminal: ['4,1'],
  administrative: ['3,1'],
};

export function AreaView({ locale, area }: { locale: Locale; area: AreaKey }) {
  const { areas, common } = getContent(locale);
  const item = areas.items[area];
  return (
    <>
      <PageHeader title={item.name} lead={<p>{item.lead}</p>} area={area} red={reds[area]} back={{ href: href(locale, 'areas'), name: common.nav.areas }}>
        <LinkButton href={consultationHref(locale, area)} arrow>
          {areas.ask}
        </LinkButton>
      </PageHeader>
      <Section title={areas.matters} tone="lit">
        <ul data-rows className="border-b border-line">
          {item.matters.map((matter) => (
            <li key={matter} className="border-t border-line py-4 text-sub">
              {matter}
            </li>
          ))}
        </ul>
      </Section>
      <Section title={areas.bring} aside={<p>{areas.bringNote}</p>}>
        <PlainList items={item.bring} />
      </Section>
      <Section title={areas.laws} aside={<p className="text-small text-muted">{areas.lawsNote}</p>} tone="lit">
        <dl data-rows className="border-b border-line">
          {laws[area].map(({ name, cite }) => (
            <div key={name.pt} className="grid gap-x-8 gap-y-1 border-t border-line py-4 sm:grid-cols-2">
              <dt className="font-semibold">{name[locale]}</dt>
              <dd className="numeric">{cite[locale]}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <OtherAreas locale={locale} area={area} />
      <ContactBand locale={locale} area={area} />
    </>
  );
}
