import Image from 'next/image';
import { LinkButton, OutLink } from '@/components/link-button';
import { ContactBand, PageHeader, Photograph, PlainList, Records, Section, Steps } from '@/components/sections';
import { getContent } from '@/content';
import waistcoat from '@/images/ibraimo-kante-colete.jpg';
import blackSuit from '@/images/ibraimo-kante-fato-preto.jpg';
import portrait from '@/images/ibraimo-kante-retrato.jpg';
import meeting from '@/images/ibraimo-kante-reuniao.jpg';
import { consultationHref, type Locale } from '@/lib/routes';
import { site } from '@/lib/site';

export function FirmView({ locale }: { locale: Locale }) {
  const { firm } = getContent(locale);
  return (
    <>
      <PageHeader title={firm.title} lead={<p>{firm.lead}</p>} area="banking" red={['5,1', '6,1']} />
      <Section title={firm.structure.title} tone="lit" photo={<Photograph image={blackSuit} alt={firm.structure.photo} area="commercial" red={['5,0']} face={[1, 1]} className="object-top" />}>
        <div className="prose-width grid gap-5 text-lead">
          {firm.structure.text.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </Section>
      <Section title={firm.work.title}>
        <Steps items={firm.work.steps} />
      </Section>
      <Section title={firm.records.title} tone="lit">
        <Records locale={locale} />
      </Section>
      <ContactBand locale={locale} />
    </>
  );
}

export function PartnerView({ locale }: { locale: Locale }) {
  const { partner, records, common } = getContent(locale);
  const pages: Record<string, { url: string; where: string }> = {
    council: { url: site.records.council, where: records.council.where },
    arbitrators: { url: site.records.arbitrators, where: records.arbitrators.where },
    firm: { url: site.records.firm.url, where: records.firm.where },
  };
  return (
    <>
      <div className="lg:grid lg:grid-cols-[minmax(0,8fr)_minmax(0,12fr)]">
        <Image src={portrait} alt={partner.photo} priority sizes="(min-width: 64rem) 40vw, 100vw" className="aspect-[4/3] h-auto w-full object-cover object-[60%_20%] lg:aspect-auto lg:h-full lg:max-h-[52rem]" />
        <div className="page flex flex-col justify-end py-12 lg:ml-0 lg:max-w-[57.6rem] lg:py-16 lg:pl-14">
          <h1 className="text-display">{partner.title}</h1>
          <p className="mt-4 text-lead text-muted">{partner.role}</p>
          <div className="prose-width mt-8 grid gap-4">
            {partner.lead.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <div className="mt-8">
            <LinkButton href={consultationHref(locale)} arrow>
              {common.consult}
            </LinkButton>
          </div>
        </div>
      </div>
      <Section title={partner.path.title} tone="lit" photo={<Photograph image={waistcoat} alt={partner.path.photo} area="arbitration" red={['2,0']} face={[2, 1]} />}>
        <ol data-rows className="border-b border-line">
          {partner.path.rows.map(({ from, to, name, place, text, record }) => (
            <li key={name + from} className="row grid gap-x-8 gap-y-1 py-6 sm:grid-cols-[9rem_minmax(0,1fr)]">
              <p className="numeric text-muted">{to ? `${from} ${locale === 'pt' ? 'a' : 'to'} ${to}` : from}</p>
              <div>
                <h3 className="text-sub">{name}</h3>
                <p className="mt-1">{place}</p>
                {text && <p className="mt-1 text-muted">{text}</p>}
                {pages[record] && (
                  <p className="mt-2 text-small">
                    <OutLink href={pages[record].url} newTab={common.newTab}>
                      {pages[record].where}
                    </OutLink>
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <Section title={partner.also.title} photo={<Photograph image={meeting} alt={partner.also.photo} area="employment" red={['1,0']} face={[2, 1]} />}>
        <PlainList items={partner.also.items} />
        <h3 className="mt-12 text-sub">{partner.languages.title}</h3>
        <p className="mt-2 text-lead">{partner.languages.text}</p>
      </Section>
      <ContactBand locale={locale} />
    </>
  );
}
