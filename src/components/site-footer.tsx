import Link from 'next/link';
import { getContent } from '@/content';
import { areaKeys, areaPage, href, type Locale } from '@/lib/routes';
import { mailUrl, site, whatsappUrl } from '@/lib/site';
import { Mark } from './mark';

export function SiteFooter({ locale }: { locale: Locale }) {
  const { common, areas, contact } = getContent(locale);
  const list = 'grid gap-0.5';
  const link = 'inline-flex min-h-[2rem] items-center py-1 leading-snug underline decoration-transparent underline-offset-4 transition-colors hover:decoration-acacia-soft';
  return (
    <footer className="site-footer on-dark bg-ink pb-10 pt-16 text-lit">
      <div className="page">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:gap-x-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)]">
          <div className="col-span-2 lg:col-span-1">
            <Mark className="h-14 w-auto" />
            <address className="mt-8 not-italic leading-relaxed">
              {site.address.street}, {site.address.district}
              <br />
              {common.cityCountry}
            </address>
            <ul className="mt-4 grid gap-0.5">
              <li>
                <a href={`tel:${site.phone.e164}`} className={link}>
                  {site.phone.display}
                </a>
              </li>
              <li>
                <a href={whatsappUrl(common.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={link}>
                  {contact.whatsapp} {site.phoneAlt.display}
                  <span className="sr-only"> ({common.newTab})</span>
                </a>
              </li>
              <li>
                <a href={mailUrl(common.emailSubject)} className={`${link} break-all`}>
                  {site.email}
                </a>
              </li>
            </ul>
          </div>
          <nav aria-label={common.footer.pages}>
            <h2 className="mb-3 text-small text-lit/75">{common.footer.pages}</h2>
            <ul className={list}>
              {(['firm', 'partner', 'publications', 'abroad', 'careers', 'contact', 'consultation'] as const).map((key) => (
                <li key={key}>
                  <Link href={href(locale, key)} className={link}>
                    {common.nav[key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={common.footer.areas}>
            <h2 className="mb-3 text-small text-lit/75">{common.footer.areas}</h2>
            <ul className={list}>
              {areaKeys.map((key) => (
                <li key={key}>
                  <Link href={href(locale, areaPage(key))} className={link}>
                    {areas.items[key].name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-14 grid gap-x-12 gap-y-6 border-t border-lit/25 pt-6 text-small text-lit/80 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <p>
            {site.legalName}
            <br />
            {common.footer.registered.replace('{number}', site.records.firm.number)}
          </p>
          <div className="lg:flex lg:justify-between lg:gap-10">
            <p className="max-w-[34rem]">{common.footer.drawing}</p>
            <ul className="mt-4 flex gap-6 lg:mt-0">
              {(['privacy', 'legal'] as const).map((key) => (
                <li key={key} className="whitespace-nowrap">
                  <Link href={href(locale, key)} className={link}>
                    {common.nav[key]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
