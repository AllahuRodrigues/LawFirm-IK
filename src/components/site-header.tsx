import Link from 'next/link';
import { getContent } from '@/content';
import { areaKeys, areaPage, consultationHref, href, otherLocale, type Locale, type PageKey } from '@/lib/routes';
import { site } from '@/lib/site';
import { AreasMenu } from './areas-menu';
import { HeaderShell } from './header-shell';
import { LanguageLink } from './language-link';
import { LinkButton } from './link-button';
import { Logo } from './mark';
import { MobileMenu } from './mobile-menu';

export function SiteHeader({ locale, page }: { locale: Locale; page: PageKey }) {
  const { common, areas } = getContent(locale);
  const other = otherLocale(locale);
  const link = (key: Exclude<PageKey, `areas.${string}`>) => ({ href: href(locale, key), name: common.nav[key], current: page === key });
  const area = areaKeys.find((key) => page === areaPage(key));
  const language = (
    <LanguageLink locale={other} href={href(other, page)} label={common.switchLanguage}>
      {common.otherLanguage}
    </LanguageLink>
  );
  const plain = (key: Exclude<PageKey, `areas.${string}`>) => {
    const { href: to, name, current } = link(key);
    return (
      <li key={key}>
        <Link href={to} aria-current={current ? 'page' : undefined} className="nav-link">
          {name}
        </Link>
      </li>
    );
  };

  return (
    <HeaderShell>
      <div className="page flex h-full items-center justify-between gap-6">
        <Link href={href(locale, 'home')} aria-label={`${site.name}, ${common.nav.home}`} className="py-2">
          <Logo />
        </Link>
        <nav aria-label={common.navLabel} className="hidden text-small xl:block">
          <ul className="flex items-center gap-5 min-[84rem]:gap-7">
            {plain('firm')}
            <li>
              <AreasMenu
                label={common.nav.areas}
                current={page === 'areas' || Boolean(area)}
                all={{ href: href(locale, 'areas'), name: common.allAreas }}
                items={areaKeys.map((key) => ({ area: key, href: href(locale, areaPage(key)), name: areas.items[key].name, current: key === area }))}
              />
            </li>
            {plain('partner')}
            {plain('publications')}
            {plain('abroad')}
            {plain('contact')}
            <li>{language}</li>
            <li>
              <LinkButton href={consultationHref(locale, area)} className="!min-h-[2.75rem] whitespace-nowrap !px-4 !py-2">
                {common.consult}
              </LinkButton>
            </li>
          </ul>
        </nav>
        <MobileMenu open={common.openMenu} close={common.closeMenu} label={common.navLabel} links={(['firm', 'areas', 'partner', 'publications', 'abroad', 'careers', 'contact'] as const).map(link)}>
          <LinkButton href={consultationHref(locale, area)} look="lit">
            {common.consult}
          </LinkButton>
          {language}
        </MobileMenu>
      </div>
    </HeaderShell>
  );
}
