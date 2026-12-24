import AxeBuilder from '@axe-core/playwright';
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { mailPort, registerPassword } from './setup';

/** The limits count by address, so each test calls from its own. */
let caller = 0;
const address = () => `10.${process.pid % 250}.${Date.now() % 250}.${(caller += 1)}`;

test.beforeEach(async ({ page }) => page.setExtraHTTPHeaders({ 'x-forwarded-for': address() }));

interface Email {
  to: string[];
  subject: string;
  text: string;
  html: string;
  reply_to?: string;
}
const emails = async (request: APIRequestContext, text: string): Promise<Email[]> =>
  ((await (await request.get(`http://localhost:${mailPort}/`)).json()) as Email[]).filter((email) => JSON.stringify(email).includes(text));

const next = (page: Page) => page.getByRole('button', { name: 'Continuar', exact: true }).click();

/** Ends on the third step, with the contacts filled in. */
async function toLastStep(page: Page, name: string, email = 'cliente@example.com') {
  await next(page);
  await expect(page.getByRole('heading', { name: 'Quando' })).toBeFocused();
  await page.getByText('Manhã').click();
  await next(page);
  await page.getByLabel('O seu nome').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Telefone ou WhatsApp').fill('84 000 0000');
}

const axe = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html.slice(0, 160)}`)).toEqual([]);
};

test('the form explains mistakes one step at a time', async ({ page }) => {
  await page.goto('/pt/pedir-consulta');
  await next(page);
  const alert = page.getByRole('alert').filter({ hasText: 'Falta corrigir' });
  await expect(alert).toBeFocused();
  await expect(alert.getByRole('listitem')).toHaveCount(1);
  await alert.getByRole('link', { name: 'Escolha uma área.' }).click();
  await expect(page.getByRole('radio', { name: 'Direito comercial e societário' })).toBeFocused();
  await page.locator('main form').getByText('Direito civil').click();
  await expect(alert).toHaveCount(0);
  await next(page);
  await page.getByLabel('Dia preferido').fill('2020-01-02');
  await next(page);
  await expect(alert).toContainText('Escolha um dia a partir de hoje.');
  await page.getByLabel('Dia preferido').fill('');
  await next(page);
  await expect(page.getByRole('heading', { name: 'Os seus contactos' })).toBeFocused();
  await page.getByLabel(/O assunto em poucas palavras/).fill('Veja https://example.com');
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(alert.getByRole('listitem')).toHaveCount(3);
  await expect(alert).toContainText('Retire as ligações');
  await page.getByLabel(/O assunto em poucas palavras/).fill('Uma herança em Maputo.');
  await page.getByRole('button', { name: 'Voltar' }).click();
  await page.getByRole('button', { name: 'O assunto' }).click();
  await expect(page.getByRole('radio', { name: 'Direito civil' })).toBeChecked();
});

test('every step of the form is accessible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/pt/pedir-consulta?area=employment');
  await expect(page.getByRole('radio', { name: 'Direito laboral' })).toBeChecked();
  await next(page);
  await axe(page);
  await next(page);
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Falta corrigir' })).toBeVisible();
  await axe(page);
});

test('a consultation request reaches the firm, the client and the register', async ({ page, request }) => {
  test.slow();
  const name = `Teste ${address()}`;
  const client = `cliente-${Date.now()}@example.com`;
  await page.goto('/pt/areas-de-pratica/arbitragem-e-mediacao');
  await page.getByRole('link', { name: 'Pedir consulta nesta área' }).click();
  await expect(page.getByRole('radio', { name: 'Arbitragem e mediação' })).toBeChecked();
  await page.locator('main form').getByText('Por vídeo').click();
  await toLastStep(page, name, client);
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(page.getByRole('heading', { name: 'Pedido recebido' })).toBeVisible({ timeout: 25_000 });
  await expect(page.locator('main')).toContainText('Até lá, a consulta não está marcada.');
  const reference = (await page.locator('main').innerText()).match(/IK-\d{6}-\w{4}/)![0];
  const chat = await page.locator('main').getByRole('link', { name: /Continuar no WhatsApp/ }).getAttribute('href');
  expect(decodeURIComponent(chat!)).toContain(reference);

  const [firm] = await emails(request, name);
  expect(firm.to).toEqual(['escritorio@example.com']);
  expect(firm.subject).toBe(`[Site] Pedido de consulta de ${name} (${reference})`);
  expect(firm.reply_to).toBe(client);
  expect(firm.text).toContain('Chegou pelo site ikadvogados.org');
  expect(firm.text).toContain('Arbitragem e mediação');
  expect(firm.text).toContain('A consulta só fica marcada quando a confirmar com a pessoa.');
  expect(firm.text).toContain('https://wa.me/258840000000');
  await expect.poll(async () => (await emails(request, `Pedido recebido: ${reference}`)).length).toBe(1);
  const [copy] = await emails(request, `Pedido recebido: ${reference}`);
  expect(copy.to).toEqual([client]);
  expect(copy.text, 'the copy repeats nothing the visitor typed').not.toContain(name);

  await page.goto('/registo');
  await page.getByLabel('Palavra-passe').fill('errada');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Palavra-passe errada' })).toBeVisible();
  await page.getByLabel('Palavra-passe').fill(registerPassword);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByLabel('Referência, nome ou contacto').fill(reference);
  await page.getByRole('button', { name: 'Procurar' }).click();
  await expect(page).toHaveURL(new RegExp(reference));
  const entry = page.getByRole('listitem').filter({ hasText: reference });
  await expect(entry).toContainText(name);
  await expect(entry).not.toContainText('O email não chegou');
  const saved = page.waitForResponse((answer) => answer.request().method() === 'POST');
  await entry.getByLabel(`Estado de ${reference}`).selectOption('Respondido');
  await saved;
  await page.reload();
  await expect(entry.getByLabel(`Estado de ${reference}`)).toHaveValue('answered');
  await axe(page);

  const file = await page.evaluate(async () => (await fetch('/registo/exportar')).text());
  expect(file).toContain(reference);
  page.on('dialog', (dialog) => dialog.accept());
  await entry.getByRole('button', { name: `Apagar ${reference}` }).click();
  await expect(entry).toHaveCount(0);
  await page.goto('/registo');
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByLabel('Palavra-passe')).toBeVisible();
});

test('messages and internship applications arrive under their own name', async ({ page, request }) => {
  test.slow();
  const name = `Teste ${address()}`;
  await page.goto('/en/contact');
  await page.getByLabel('Your name').fill(name);
  await page.getByLabel(/Phone/).last().fill('+351 912 000 000');
  await page.getByLabel(/Your message/).fill('Two questions about a lease.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('heading', { name: 'Message received' })).toBeVisible({ timeout: 25_000 });
  const [message] = await emails(request, name);
  expect(message.subject).toContain(`[Site] Mensagem de ${name} (IK-`);
  expect(message.text).toContain('Escreveu em: Inglês');
  expect(message.text).toContain('https://wa.me/351912000000');

  await page.goto('/pt/carreiras');
  await page.getByLabel('O seu nome').fill(`${name} B`);
  await page.getByLabel('Telefone ou WhatsApp').fill('84 000 0000');
  await page.getByLabel(/Curso, universidade/).fill('Direito, UEM, 2025');
  await page.getByLabel(/Porque quer/).fill('Quero trabalhar em contencioso.');
  await page.getByRole('button', { name: 'Enviar candidatura' }).click();
  await expect(page.getByRole('heading', { name: 'Candidatura recebida' })).toBeVisible({ timeout: 25_000 });
  const [application] = await emails(request, `${name} B`);
  expect(application.subject).toContain('[Site] Candidatura a estágio de');
});

test('when the email service breaks the form says so and keeps the text', async ({ page }) => {
  test.slow();
  await page.goto('/pt/pedir-consulta?area=property');
  await toLastStep(page, 'Avaria Teste');
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Não foi possível confirmar o envio' })).toBeFocused({ timeout: 25_000 });
  await expect(page.getByLabel('O seu nome')).toHaveValue('Avaria Teste');
});

test('a WhatsApp click carries a reference and is recorded', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same code on both');
  await page.goto('/pt/contactos');
  // Keeps the link from opening WhatsApp. The site's own listener runs first.
  await page.evaluate(() => document.addEventListener('click', (event) => event.preventDefault()));
  const logged = page.waitForResponse('**/api/contact/click');
  const link = page.locator('main a[href*="wa.me"]').first();
  await link.click();
  expect((await logged).status()).toBe(204);
  const message = decodeURIComponent((await link.getAttribute('href'))!);
  expect(message).toMatch(/através do site|pelo site|no site/);
  const reference = message.match(/Referência do site: (IK-\d{6}-\w{4})$/)![1];
  await page.locator('main a[href^="mailto:"]').first().click();
  expect(decodeURIComponent((await page.locator('main a[href^="mailto:"]').first().getAttribute('href'))!)).toMatch(/subject=Contacto pelo site \(IK-/);

  await page.goto('/registo');
  await page.getByLabel('Palavra-passe').fill(registerPassword);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Ligações abertas' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: reference })).toContainText('WhatsApp, português/pt/contactos');
});

test('the register is closed to strangers', async ({ request, page }) => {
  const file = await request.get('/registo/exportar', { maxRedirects: 0 });
  expect(file.status()).toBe(303);
  const forged = await request.get('/registo/exportar', { maxRedirects: 0, headers: { cookie: `registo=${Date.now() + 1e9}.forged` } });
  expect(forged.status()).toBe(303);
  const response = await page.goto('/registo');
  expect(response!.headers()['x-robots-tag']).toContain('noindex');
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);
  for (let attempt = 0; attempt < 9; attempt += 1) {
    const answered = page.waitForResponse((answer) => answer.request().method() === 'POST');
    await page.getByLabel('Palavra-passe').fill(`tentativa ${attempt}`);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await answered;
    await expect(page.getByLabel('Palavra-passe')).toHaveValue('');
  }
  await expect(page.getByRole('alert').filter({ hasText: 'Demasiadas tentativas' })).toBeVisible();
  await page.getByLabel('Palavra-passe').fill(registerPassword);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Demasiadas tentativas' })).toBeVisible();
});

test('the API refuses unwanted requests', async ({ request, baseURL, isMobile }) => {
  test.skip(isMobile, 'no browser involved');
  test.slow();
  const from = address();
  const good = { kind: 'consultation', area: 'civil', mode: 'office', period: 'any', language: 'pt', name: 'Teste API', email: 'teste@example.com' };
  const post = async (data: unknown, headers: Record<string, string> = {}) =>
    request.post('/api/contact', { data, headers: { origin: baseURL!, 'x-forwarded-for': from, ...headers } });
  const status = async (data: unknown, headers = {}) => (await post(data, headers)).status();
  const token = async () => (await (await request.get('/api/contact')).json()).token as string;

  expect(await status(good, { origin: 'https://example.com' }), 'another site').toBe(403);
  expect(await status(good, { origin: '' }), 'no origin').toBe(403);
  expect(await status({})).toBe(400);
  expect(await status('not json')).toBe(400);
  expect(await status({ ...good, email: 'a@b.pt\r\nBcc: x@y.pt' })).toBe(400);
  expect(await status({ ...good, kind: 'other' }), 'unknown form').toBe(400);
  expect(await status({ ...good, website: 'spam' }), 'trap field').toBe(400);
  expect(await status({ ...good, matter: 'compre em www.example.com' }), 'link').toBe(400);
  expect(await status({ ...good, matter: 'x'.repeat(20_000) })).toBe(413);
  expect(await status(good), 'no pass').toBe(409);
  expect(await status({ ...good, token: await token() }), 'too fast').toBe(409);
  const passes = await Promise.all(Array.from({ length: 10 }, token));
  expect(await status({ ...good, token: passes[0].slice(0, -3) + 'AAA' }), 'forged').toBe(409);

  await new Promise((resolve) => setTimeout(resolve, 3_100));
  const sent = await post({ ...good, name: 'Teste\u0000 \u202eAPI', token: passes[0] });
  expect(sent.status()).toBe(200);
  const [mail] = await emails(request, (await sent.json()).reference);
  expect(mail.subject, 'invisible characters are removed').toContain('de Teste API (');
  expect(await status({ ...good, token: passes[0] }), 'used twice').toBe(409);
  const missing = await post({ ...good, email: 'ana@nao-existe.invalid', token: passes[1] });
  expect(await missing.json()).toMatchObject({ errors: { email: 'emailDomain' } });
  const rest = [];
  for (const pass of passes.slice(1, 8)) rest.push(await status({ ...good, token: pass }));
  expect(rest.filter((code) => code === 200).length).toBe(5);
  expect(rest.at(-1), 'too many').toBe(429);
  const copies = (await emails(request, 'teste@example.com')).filter(({ to }) => to[0] === 'teste@example.com');
  expect(copies.length, 'one address never gets more than three copies a day').toBeLessThanOrEqual(3);
});

test('pages send the security headers', async ({ request }) => {
  const headers = (await request.get('/pt')).headers();
  expect(headers['content-security-policy']).toContain("default-src 'self'");
  expect(headers['content-security-policy']).not.toContain('unsafe-eval');
  expect(headers['strict-transport-security']).toContain('max-age=');
  expect(headers['x-frame-options']).toBe('DENY');
});
