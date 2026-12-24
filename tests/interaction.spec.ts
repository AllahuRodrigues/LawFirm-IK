import { expect, test } from '@playwright/test';

test('the root address picks a language', async ({ request }) => {
  const go = async (headers: Record<string, string>) => (await request.get('/', { headers, maxRedirects: 0 })).headers().location;
  expect(await go({ 'accept-language': 'en-GB,en;q=0.9' })).toBe('/en');
  expect(await go({ 'accept-language': 'pt-PT,pt;q=0.9,en;q=0.8' })).toBe('/pt');
  expect(await go({ 'accept-language': 'fr' })).toBe('/pt');
  expect(await go({ 'accept-language': 'pt', cookie: 'lang=en' })).toBe('/en');
});

test('the language switch keeps the page and is remembered', async ({ page, isMobile }) => {
  await page.goto('/pt/areas-de-pratica/direito-laboral');
  if (isMobile) await page.getByRole('button', { name: 'Abrir menu' }).click();
  await page.getByRole('link', { name: 'Read this page in English' }).click();
  await expect(page).toHaveURL('/en/practice-areas/employment-law');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goto('/');
  await expect(page).toHaveURL('/en');
});

test('unknown addresses give a 404 in both languages', async ({ page }) => {
  for (const path of ['/pt/nada', '/fr', '/en/areas-de-pratica']) {
    const response = await page.goto(path);
    expect(response!.status(), path).toBe(404);
    await expect(page.getByRole('heading', { name: 'Esta página não existe' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'This page does not exist' })).toBeVisible();
  }
});

test('the wall changes with the area under the pointer or the focus', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await page.goto('/pt');
  const list = page.locator('main [data-rows]').first();
  const shown = page.locator('.area-stack > [data-on="true"]');
  await list.getByRole('link', { name: /Direito penal/ }).hover();
  await expect(page.locator('.area-stack > div').nth(6)).toHaveAttribute('data-on', 'true');
  await expect(shown).toHaveCount(1);
  await list.getByRole('link', { name: /Direito bancário/ }).focus();
  await expect(page.locator('.area-stack > div').nth(1)).toHaveAttribute('data-on', 'true');
});

test('the wall opens until only the portrait is left', async ({ page }) => {
  await page.goto('/pt');
  const wall = page.locator('main [data-wall]');
  const photo = page.getByRole('img', { name: /Ibraimo Kanté/ });
  await photo.scrollIntoViewIfNeeded();
  await expect(wall).toHaveAttribute('d', /M0 0h900/, { timeout: 10_000 });
  await photo.evaluate((image) => window.scrollTo({ top: image.getBoundingClientRect().top + window.scrollY - 40 }));
  await expect(wall).toHaveAttribute('d', '');
  await expect(photo).toBeInViewport();
});

test('his photographs are all on the site and open in the wall', async ({ page }) => {
  for (const [path, count] of [['/pt', 1], ['/pt/sobre', 1], ['/en/team/ibraimo-kante', 3]] as const) {
    await page.goto(path);
    const photos = page.getByRole('main').getByRole('img', { name: /Ibraimo Kanté/ });
    await expect(photos).toHaveCount(count);
    for (const photo of await photos.all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    }
  }
});

test('without motion the portrait has no wall', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/pt');
  await page.waitForTimeout(800);
  await expect(page.locator('main svg:has([data-wall])')).toBeHidden();
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('the pages can be read and the form says how to write', async ({ page }) => {
    await page.goto('/pt');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('main svg:has([data-wall])')).toBeHidden();
    await page.goto('/pt/contactos');
    await expect(page.locator('noscript p')).toContainText('Este formulário precisa de JavaScript.');
    await expect(page.locator('noscript p')).toBeVisible();
  });
});

test('copy buttons copy and confirm', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/pt/contactos');
  await page.getByRole('button', { name: /Copiar \+258 84/ }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Copiado' })).toHaveCount(1);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('+258 84 577 5185');
});

test('the phone menu opens, closes with Escape and navigates', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone only');
  await page.goto('/pt');
  const button = page.getByRole('button', { name: 'Abrir menu' });
  await button.click();
  const menu = page.getByRole('dialog');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await menu.getByRole('link', { name: 'A firma' }).click();
  await expect(page).toHaveURL('/pt/sobre');
  await expect(menu).toBeHidden();
});

test('the areas panel opens and closes with Escape', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await page.goto('/pt');
  const header = page.locator('.site-header');
  const button = header.getByRole('button', { name: 'Áreas de prática' });
  await expect(header.getByRole('link', { name: 'Direito penal' })).toBeHidden();
  await button.click();
  await expect(header.getByRole('link', { name: 'Direito penal' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(header.getByRole('link', { name: 'Direito penal' })).toBeHidden();
  await expect(button).toBeFocused();
});

test('the header fits on one line on a small laptop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  for (const path of ['/pt', '/en']) {
    await page.goto(path);
    const heights = await page.locator('.site-header a.btn, .site-header .nav-link').evaluateAll((all) => all.map((element) => element.getBoundingClientRect().height));
    expect(Math.max(...heights), path).toBeLessThan(50);
    const action = page.getByRole('main').getByRole('link', { name: /Pedir consulta|Request a consultation/ }).first();
    await expect(action, 'the first action needs no scrolling').toBeInViewport({ ratio: 1 });
  }
});

test('keyboard users can skip to the content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await page.goto('/en');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});
