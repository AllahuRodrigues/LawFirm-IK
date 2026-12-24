import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { href, languageTag, locales, otherLocale, pageKeys } from '../src/lib/routes';
import { site } from '../src/lib/site';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const locale of locales) {
  for (const page of pageKeys) {
    const path = href(locale, page);

    test(`${path} renders, describes itself and is accessible`, async ({ page: tab }) => {
      const problems: string[] = [];
      tab.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
      tab.on('pageerror', (error) => problems.push(error.message));
      tab.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

      await tab.goto(path);
      await expect(tab.locator('h1')).toHaveCount(1);
      await expect(tab.locator('html')).toHaveAttribute('lang', languageTag[locale]);

      const own = site.url + path;
      const other = site.url + href(otherLocale(locale), page);
      await expect(tab.locator('link[rel=canonical]')).toHaveAttribute('href', own);
      await expect(tab.locator(`link[hreflang=${locale}]`)).toHaveAttribute('href', own);
      await expect(tab.locator(`link[hreflang=${otherLocale(locale)}]`)).toHaveAttribute('href', other);
      await expect(tab.locator('link[hreflang=x-default]')).toHaveAttribute('href', site.url + href('pt', page));
      const data = await tab.locator('script[type="application/ld+json"]').textContent();
      expect(JSON.parse(data!)['@graph'].length).toBeGreaterThan(3);
      expect(data).not.toMatch(/aggregateRating|"review"|priceRange/);

      const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, 'no sideways scroll').toBeLessThanOrEqual(0);

      const { violations } = await new AxeBuilder({ page: tab }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html.slice(0, 140)).join(' | ')}`)).toEqual([]);
      expect(await tab.content(), 'company and tax numbers stay private').not.toMatch(/\bNUEL\b|\bNUIT\b/);
      expect(problems).toEqual([]);
    });
  }
}

test('every internal link works', async ({ request, isMobile }) => {
  test.skip(isMobile, 'no browser involved');
  const found = new Set<string>();
  const pages = locales.flatMap((locale) => pageKeys.map((page) => href(locale, page)));
  for (const path of pages) {
    const html = await (await request.get(path)).text();
    for (const [, link] of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g)) found.add(link.replaceAll('&amp;', '&'));
  }
  expect(found.size).toBeGreaterThan(40);
  for (const link of found) expect((await request.get(link, { maxRedirects: 0 })).status(), link).toBe(200);
});

test('the sitemap lists every page in both languages', async ({ request, isMobile }) => {
  test.skip(isMobile, 'no browser involved');
  const map = await (await request.get('/sitemap.xml')).text();
  for (const locale of locales) for (const page of pageKeys) expect(map).toContain(`<loc>${site.url}${href(locale, page)}</loc>`);
  expect(map).not.toContain('registo');
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${site.url}/sitemap.xml`);
});

test('addresses of the old site lead to the new pages for good', async ({ request, isMobile }) => {
  test.skip(isMobile, 'no browser involved');
  const moved = {
    '/sobre': '/pt/sobre',
    '/servicos': '/pt/areas-de-pratica',
    '/carreira': '/pt/carreiras',
    '/contato': '/pt/contactos',
    '/contato?assunto=estagio': '/pt/carreiras',
    '/agendar': '/pt/pedir-consulta',
    '/entrar': '/pt/contactos',
  };
  for (const [from, to] of Object.entries(moved)) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(response.headers().location.split('?')[0], from).toBe(to);
  }
});

test('contact links carry the right numbers', async ({ page: tab }) => {
  await tab.goto('/pt/contactos');
  const links = await tab.locator('main a').evaluateAll((all) => all.map((link) => link.getAttribute('href')!));
  for (const expected of ['tel:+258845775185', 'mailto:ibrakante@ikadvogados.co.mz', 'https://wa.me/258865772780?text=', 'https://www.google.com/maps/'])
    expect(links.some((link) => link.startsWith(expected)), expected).toBe(true);
});
