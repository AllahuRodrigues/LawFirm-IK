import './globals.css';
import type { Metadata } from 'next';
import { LinkButton } from '@/components/link-button';
import { Mark } from '@/components/mark';
import { AreaScreen } from '@/components/screen';
import { getContent } from '@/content';
import { fontVariables } from '@/lib/fonts';
import { href, languageTag, locales } from '@/lib/routes';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: `404 | ${site.name}`, robots: { index: false } };

/** The language is unknown here, so the page is set in both. */
export default function GlobalNotFound() {
  return (
    <html lang="pt-MZ" className={fontVariables}>
      <body>
        <main className="flex min-h-dvh flex-col">
          <div className="h-[34dvh]">
            <AreaScreen area="commercial" columns={20} rows={5} red={['12,2']} />
          </div>
          <div className="page flex-1 py-12">
            <Mark className="h-10 w-auto" />
            <h1 className="sr-only">404</h1>
            <div className="mt-8 grid gap-12 md:grid-cols-2">
              {locales.map((locale) => {
                const { common, notFound } = getContent(locale);
                return (
                  <section key={locale} lang={languageTag[locale]}>
                    <h2 className="text-title">{notFound.title}</h2>
                    <p className="prose-width mt-4">{notFound.text}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <LinkButton href={href(locale, 'areas')}>{common.nav.areas}</LinkButton>
                      <LinkButton href={href(locale, 'home')} look="line">
                        {common.nav.home}
                      </LinkButton>
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
