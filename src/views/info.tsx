import Link from 'next/link';
import { Clock, Offset } from '@/components/clocks';
import { CopyButton } from '@/components/copy-button';
import { EnquiryForm } from '@/components/enquiry-form';
import { LinkButton, OutLink } from '@/components/link-button';
import { OfficeStatus } from '@/components/office-status';
import { Screen } from '@/components/screen';
import { UNIT } from '@/components/screens';
import { ContactBand, Hours, PageHeader, PlainList, Section, Steps } from '@/components/sections';
import { getContent } from '@/content';
import type { Kind } from '@/lib/enquiry';
import { areaKeys, areaPage, consultationHref, href, languageTag, type AreaKey, type Locale } from '@/lib/routes';
import { mailUrl, mapsUrl, site, whatsappUrl } from '@/lib/site';

function Form({ kind, locale }: { kind: Kind; locale: Locale }) {
  const { form, areas, common } = getContent(locale);
  const areaNames = Object.fromEntries(areaKeys.map((key) => [key, areas.items[key].name])) as Record<AreaKey, string>;
  return <EnquiryForm kind={kind} locale={locale} text={form} areaNames={areaNames} privacyHref={href(locale, 'privacy')} noDocuments={common.noDocuments} newTab={common.newTab} />;
}

export function PublicationsView({ locale }: { locale: Locale }) {
  const { publications, common } = getContent(locale);
  const { article } = publications;
  return (
    <>
      <PageHeader title={publications.title} lead={<p>{publications.lead}</p>} area="property" red={['5,2']} />
      <Section
        title={article.kind}
        tone="lit"
        aside={
          <p className="text-muted">
            {article.where}, {article.date}
          </p>
        }
      >
        <article>
          <h3 className="max-w-[44rem] text-title">{article.title}</h3>
          <blockquote lang={languageTag[locale]} className="prose-width mt-8 border-l-4 border-acacia pl-5 text-lead">
            {article.quote}
          </blockquote>
          <h4 className="mt-10 font-semibold">{article.coversTitle}</h4>
          <div className="mt-3">
            <PlainList items={article.covers} />
          </div>
          <p className="prose-width mt-8">{article.ask}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <LinkButton href={mailUrl(article.title)} look="line">
              {article.askLink}
            </LinkButton>
            <Link href={href(locale, areaPage('property'))} className="link inline-flex min-h-[2.75rem] items-center">
              {article.related}
            </Link>
          </div>
        </article>
      </Section>
      <Section title={publications.talksTitle}>
        <ul data-rows className="border-b border-line">
          {publications.talks.map(({ date, role, title, where, record, link }) => (
            <li key={title} className="row grid gap-x-8 gap-y-1 py-6 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <p className="text-muted">
                {date}
                <br />
                {role}
              </p>
              <div>
                <h3 className="text-sub">{title}</h3>
                <p className="mt-2">{where}</p>
                {record && (
                  <p className="mt-2 text-small">
                    <OutLink href={site.records.conference} newTab={common.newTab}>
                      {link}
                    </OutLink>
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Section>
      <ContactBand locale={locale} />
    </>
  );
}

const cities = [
  { key: 'maputo', zone: 'Africa/Maputo' },
  { key: 'lisbon', zone: 'Europe/Lisbon' },
  { key: 'london', zone: 'Europe/London' },
  { key: 'luanda', zone: 'Africa/Luanda' },
  { key: 'nairobi', zone: 'Africa/Nairobi' },
  { key: 'newYork', zone: 'America/New_York' },
] as const;

export function AbroadView({ locale }: { locale: Locale }) {
  const { abroad, home, common } = getContent(locale);
  return (
    <>
      <PageHeader title={abroad.title} lead={<p>{abroad.lead}</p>} area="arbitration" red={['2,0', '5,2']}>
        <LinkButton href={consultationHref(locale)} arrow>
          {common.consult}
        </LinkButton>
      </PageHeader>
      <Section title={abroad.clocks.title} aside={<p>{abroad.clocks.text}</p>} tone="lit">
        <ul className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-6 sm:gap-x-0">
          {cities.map(({ key, zone }) => (
            <li key={key}>
              <div className="aspect-[3/5]">
                <Screen still zone={zone} width={3 * UNIT} height={5 * UNIT} fields={[{ x: 0, y: 0, w: 3, h: 5, cw: 3, ch: 5, gap: 1, gapY: 0.9, depth: 52, shape: 'arch', red: key === 'maputo' ? ['0,0'] : [] }]} />
              </div>
              <p className="mt-3 text-sub font-medium">
                <Clock zone={zone} />
              </p>
              <p>{home.abroad.cities[key]}</p>
              <p className="text-small text-muted">{key !== 'maputo' && <Offset zone={zone} text={abroad.clocks} />}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section title={abroad.topicsTitle} aside={<p className="text-small text-muted">{abroad.note}</p>}>
        <dl data-rows className="border-b border-line">
          {abroad.topics.map(({ title, text, source, url }) => (
            <div key={title} className="row grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[minmax(0,3fr)_minmax(0,7fr)]">
              <dt className="text-sub font-medium">{title}</dt>
              <dd>
                {text}
                {url && (
                  <span className="mt-2 block text-small">
                    {abroad.source}:{' '}
                    <OutLink href={url} newTab={common.newTab}>
                      {source}
                    </OutLink>
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title={abroad.portugal.title} tone="lit" id="portugal">
        <div className="prose-width grid gap-5 text-lead">
          {abroad.portugal.text.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </Section>
      <ContactBand locale={locale} />
    </>
  );
}

export function CareersView({ locale }: { locale: Locale }) {
  const { careers } = getContent(locale);
  return (
    <>
      <PageHeader title={careers.title} lead={<p>{careers.lead}</p>} area="administrative" red={['4,1']}>
        <p className="prose-width border-l-4 border-acacia pl-4">{careers.availability}</p>
      </PageHeader>
      <Section title={careers.requirements.title} tone="lit">
        <PlainList items={careers.requirements.items} />
      </Section>
      <Section title={careers.includes.title}>
        <PlainList items={careers.includes.items} />
      </Section>
      <Section title={careers.steps.title} tone="lit">
        <Steps items={careers.steps.items} />
      </Section>
      <Section title={careers.form}>
        <Form kind="internship" locale={locale} />
      </Section>
    </>
  );
}

export function ContactView({ locale }: { locale: Locale }) {
  const { contact, common } = getContent(locale);
  const rows = [
    { label: contact.phone, value: site.phone.display, href: `tel:${site.phone.e164}` },
    { label: contact.whatsapp, value: site.phoneAlt.display, href: whatsappUrl(common.whatsappMessage), outside: true },
    { label: contact.email, value: site.email, href: mailUrl(common.emailSubject) },
  ];
  return (
    <>
      <PageHeader title={contact.title} lead={<p>{contact.lead}</p>} area="arbitration" red={['3,0']}>
        <LinkButton href={consultationHref(locale)} arrow>
          {common.consult}
        </LinkButton>
      </PageHeader>
      <section className="bg-lit py-14 lg:py-20">
        <div className="page grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <dl className="self-start border-b border-line">
            {rows.map(({ label, value, href: to, outside }) => (
              <div key={label} className="row grid gap-x-6 py-5 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-center">
                <dt className="text-muted">{label}</dt>
                <dd className="contents">
                  <a href={to} {...(outside && { target: '_blank', rel: 'noopener noreferrer' })} className="numeric break-all text-[clamp(1.3rem,1rem+1.4vw,2rem)] font-medium leading-tight tracking-[-0.025em] underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:decoration-acacia">
                    {value}
                    {outside && <span className="sr-only"> ({common.newTab})</span>}
                  </a>
                  <CopyButton value={value} label={contact.copy} done={contact.copied} />
                </dd>
              </div>
            ))}
          </dl>
          <div className="grid content-start gap-8">
            <div>
              <h2 className="text-sub">{contact.address}</h2>
              <address className="mt-2 not-italic">
                {site.address.street}
                <br />
                {site.address.district}
                <br />
                {common.cityCountry}
              </address>
              <p className="mt-3">
                <OutLink href={mapsUrl} newTab={common.newTab}>
                  {contact.map}
                </OutLink>
              </p>
            </div>
            <div>
              <h2 className="text-sub">{contact.hoursTitle}</h2>
              <div className="mt-2">
                <Hours locale={locale} />
              </div>
              <div className="mt-2 font-semibold">
                <OfficeStatus text={contact.status} languageTag={languageTag[locale]} />
              </div>
            </div>
          </div>
        </div>
      </section>
      <Section title={contact.writeTitle}>
        <Form kind="message" locale={locale} />
      </Section>
    </>
  );
}

export function ConsultationView({ locale }: { locale: Locale }) {
  const { consultation } = getContent(locale);
  return (
    <div className="page pb-20 pt-10 lg:pb-28 lg:pt-16">
      <h1 className="text-[clamp(2.4rem,1.5rem+3.3vw,4.5rem)] leading-[1] tracking-[-0.035em]">{consultation.title}</h1>
      <p className="prose-width mt-5 text-lead">{consultation.lead}</p>
      <div className="mt-12 lg:mt-16">
        <Form kind="consultation" locale={locale} />
      </div>
    </div>
  );
}

export function TextView({ locale, page }: { locale: Locale; page: 'privacy' | 'legal' }) {
  const content = getContent(locale);
  const { title, lead, sections } = content[page];
  return (
    <>
      <PageHeader title={title} lead={<p>{lead}</p>} area={page === 'privacy' ? 'employment' : 'banking'} />
      <div className="bg-lit py-14 lg:py-20">
        <div className="page">
          {sections.map((section) => (
            <section key={section.title} className="split !gap-y-3 border-t border-line py-8">
              <h2 className="text-sub">{section.title}</h2>
              <div className="prose-width grid gap-4">
                {section.text.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            </section>
          ))}
          {page === 'privacy' && <p className="border-t border-line pt-6 text-small text-muted">{content.privacy.updated}</p>}
        </div>
      </div>
    </>
  );
}
