import type { StaticImageData } from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getContent } from '@/content';
import { cx } from '@/lib/cx';
import { areaKeys, areaPage, consultationHref, href, languageTag, type AreaKey, type Locale } from '@/lib/routes';
import { mailUrl, mapsUrl, site, whatsappUrl } from '@/lib/site';
import { Icon } from './icons';
import { LinkButton, OutLink } from './link-button';
import { OfficeStatus } from './office-status';
import { PortraitWall } from './portrait-wall';
import { AreaScreen, AreaSign } from './screen';
import { areaScreens } from './screens';

interface PageHeaderProps {
  title: string;
  lead?: ReactNode;
  area?: AreaKey;
  red?: string[];
  back?: { href: string; name: string };
  children?: ReactNode;
}

/** The opening of every page but the home page: the words on paper, a wall beside them. */
export function PageHeader({ title, lead, area = 'commercial', red, back, children }: PageHeaderProps) {
  return (
    <div className="flex flex-col-reverse lg:grid lg:grid-cols-[minmax(0,12fr)_minmax(0,8fr)]">
      <div className="page flex flex-col justify-end pb-14 pt-10 lg:mr-0 lg:min-h-[30rem] lg:max-w-[57.6rem] lg:pb-16 lg:pr-12 lg:pt-20 min-[96rem]:justify-self-end">
        {back && (
          <p className="mb-4">
            <Link href={back.href} className="link inline-flex min-h-[2.75rem] items-center">
              {back.name}
            </Link>
          </p>
        )}
        <h1 className="text-[clamp(2.4rem,1.5rem+3.3vw,4.5rem)] leading-[1] tracking-[-0.035em]">{title}</h1>
        {lead && <div className="prose-width mt-6 grid gap-4 text-lead">{lead}</div>}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
      <div className="h-36 sm:h-52 lg:h-auto">
        <AreaScreen first area={area} columns={8} rows={7} red={red} fit="xMinYMin slice" />
      </div>
    </div>
  );
}

/**
 * A photograph set into the building: seen through the wall until the page is
 * scrolled, with a row of the same openings under it.
 */
export function Photograph({ image, alt, area, red, face, className }: { image: StaticImageData; alt: string; area: AreaKey; red: string[]; face: [number, number]; className?: string }) {
  const { ch } = areaScreens[area];
  return (
    <div>
      <PortraitWall image={image} alt={alt} grid={[4, 5]} face={face} sizes="(min-width: 64rem) 26rem, (min-width: 28rem) 26rem, 100vw" className={cx('aspect-[4/5]', className)} />
      <AreaScreen area={area} columns={8} rows={Math.max(1, ch)} red={red} className="block h-auto w-full" />
    </div>
  );
}

/** What a section is on the left edge, what it says on the second one. */
export function Section({ title, aside, photo, tone, id, children }: { title: string; aside?: ReactNode; photo?: ReactNode; tone?: 'wall' | 'lit'; id?: string; children: ReactNode }) {
  return (
    <section id={id} className={cx('py-16 lg:py-24', tone === 'wall' && 'bg-wall', tone === 'lit' && 'bg-lit')}>
      <div className="page split">
        <div>
          <h2 data-lines className="text-title">
            {title}
          </h2>
          {aside && <div className="mt-4 max-w-[26rem]">{aside}</div>}
          {photo && <div className="mt-8 max-w-[26rem]">{photo}</div>}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

export function PlainList({ items }: { items: readonly string[] }) {
  return (
    <ul data-rows className="border-b border-line">
      {items.map((item) => (
        <li key={item} className="border-t border-line py-3.5">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Three things that happen in this order, so they are numbered. */
export function Steps({ items }: { items: ReadonlyArray<{ name: string; text: string }> }) {
  return (
    <ol data-rows className="border-b border-line">
      {items.map(({ name, text }, index) => (
        <li key={name} className="grid grid-cols-[3rem_minmax(0,1fr)] border-t border-line py-6 sm:grid-cols-[5rem_minmax(0,1fr)]">
          <span className="numeric text-sub font-medium text-acacia-ink" aria-hidden="true">
            {index + 1}
          </span>
          <div>
            <h3 className="text-sub">{name}</h3>
            <p className="prose-width mt-2">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

const recordKeys = ['firm', 'card', 'council', 'arbitrators'] as const;

/** Facts with the public page where each can be confirmed. */
export function Records({ locale }: { locale: Locale }) {
  const { records, common } = getContent(locale);
  const facts = {
    firm: site.records.firm,
    card: site.records.card,
    council: { number: '', url: site.records.council },
    arbitrators: { number: '', url: site.records.arbitrators },
  };
  return (
    <dl data-rows className="border-b border-line">
      {recordKeys.map((key) => (
        <div key={key} className="row grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-baseline">
          <dt>{records[key].what}</dt>
          <dd className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <span className="numeric text-sub font-medium">{records[key].value.replace('{number}', facts[key].number)}</span>
            <OutLink href={facts[key].url} newTab={common.newTab} className="text-small">
              {records[key].where}
            </OutLink>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function OtherAreas({ locale, area }: { locale: Locale; area: AreaKey }) {
  const { areas } = getContent(locale);
  return (
    <Section title={areas.others}>
      <ul data-rows className="grid border-b border-line sm:grid-cols-2 sm:gap-x-10">
        {areaKeys
          .filter((key) => key !== area)
          .map((key) => (
            <li key={key} className="row">
              <Link href={href(locale, areaPage(key))} className="group flex items-center gap-4 py-3.5">
                <AreaSign area={key} className="!h-11 !w-11" />
                <span className="flex-1 font-medium">{areas.items[key].name}</span>
                <Icon name="arrow" className="arrow text-acacia" />
              </Link>
            </li>
          ))}
      </ul>
    </Section>
  );
}

/** Address, hours and every way to reach the office, on the red of the acacias. */
export function ContactBand({ locale, area }: { locale: Locale; area?: AreaKey }) {
  const { home, contact, common } = getContent(locale);
  return (
    <section className="on-acacia bg-acacia py-16 text-white lg:py-24">
      <div className="page split">
        <div className="flex flex-col justify-between gap-10">
          <h2 data-lines className="text-title">
            {home.contact.title}
          </h2>
          <div className="flex flex-wrap gap-3 lg:flex-col lg:items-start">
            <LinkButton href={consultationHref(locale, area)} look="lit" arrow>
              {common.consult}
            </LinkButton>
            <LinkButton href={whatsappUrl(common.whatsappMessage)} look="lit-line" newTab={common.newTab}>
              {contact.whatsapp}
            </LinkButton>
          </div>
        </div>
        <div>
          <a href={`tel:${site.phone.e164}`} className="numeric block text-[clamp(1.9rem,1rem+4vw,4.25rem)] font-medium leading-none tracking-[-0.04em] decoration-2 underline-offset-8 hover:underline">
            {site.phone.display}
          </a>
          <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-white/70 pt-6 sm:grid-cols-2">
            <div>
              <address className="not-italic">
                {site.address.street}
                <br />
                {site.address.district}, {common.cityCountry}
              </address>
              <p className="mt-3">
                <OutLink href={mapsUrl} newTab={common.newTab}>
                  {contact.map}
                </OutLink>
              </p>
              <p className="mt-3">
                <a href={mailUrl(common.emailSubject)} className="link break-all">
                  {site.email}
                </a>
              </p>
            </div>
            <div>
              <Hours locale={locale} />
              <div className="mt-3 font-semibold">
                <OfficeStatus text={contact.status} languageTag={languageTag[locale]} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Hours({ locale }: { locale: Locale }) {
  const { contact } = getContent(locale);
  return (
    <dl>
      {contact.hours.map(({ days, time }) => (
        <div key={days} className="flex justify-between gap-6">
          <dt>{days}</dt>
          <dd className="numeric text-right">{time}</dd>
        </div>
      ))}
    </dl>
  );
}
