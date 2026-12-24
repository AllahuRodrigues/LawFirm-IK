import { expect, test } from '@playwright/test';
import { en } from '../src/content/en';
import { laws } from '../src/content/laws';
import { pt } from '../src/content/pt';
import { emptyEnquiry, validateEnquiry } from '../src/lib/enquiry';
import { officeStatus } from '../src/lib/hours';
import { areaKeys } from '../src/lib/routes';

test.skip(({ isMobile }) => isMobile, 'no browser involved');

/** Words that are the same in both languages on purpose. */
const shared = new Set(['Ibraimo Kanté', 'WhatsApp', 'Email', 'Cookies', 'Maputo', 'Luanda', 'Nairobi', 'Zaheer Lorgat Advogados, Maputo', 'Ibraimo Kanté Advogados', 'Maputo, {time}', '{weekday}', 'APIEX', 'council', 'arbitrators', 'firm', 'conference']);

function pairs(a: unknown, b: unknown, path = ''): Array<[string, string, string]> {
  if (typeof a === 'string') return [[path, a, b as string]];
  if (typeof a !== 'object' || a === null) return [];
  if (Array.isArray(a)) expect((b as unknown[]).length, `${path} has the same number of items`).toBe(a.length);
  return Object.entries(a as object).flatMap(([key, value]) => pairs(value, (b as Record<string, unknown>)[key], `${path}.${key}`));
}

test('every text exists in both languages and is translated', () => {
  for (const [path, a, b] of pairs(pt, en)) {
    expect(Boolean(b), `${path}: ${b}`).toBe(Boolean(a));
    if (!a || shared.has(a) || /^\d{4}$|^https?:/.test(a) || path.endsWith('.office.hint') || path.includes('.languages.')) continue;
    expect(a, `${path} is identical in both languages`).not.toBe(b);
  }
});

test('the same numbers appear in both languages', () => {
  const numbers = (text: string) => (text.match(/\d+(?:[/.]\d+)*/g) ?? []).map((n) => n.replace(/^0/, '')).sort();
  for (const [path, a, b] of pairs(pt, en)) {
    if (/hours|times|clocks|description/.test(path)) continue; // 17h00 and 5 pm
    expect(numbers(a), `${path}: ${a} / ${b}`).toEqual(numbers(b));
  }
});

test('no language leaks into the other', () => {
  for (const [path, a, b] of pairs(pt, en)) {
    if (path === '.common.switchLanguage' || path.endsWith('.record')) continue;
    expect(a, path).not.toMatch(/\b(the|and|with|your|firm|lawyer)\b/i);
    expect(b.replaceAll('Finalidade da Caução nos Contratos de Arrendamento', ''), path).not.toMatch(/\b(não|para|uma|direito|advogado|consulta)\b/i);
  }
});

test('the Bar Statute and the house style hold', () => {
  // Article 78 of Law 28/2009: no praise, no promises, no prices, nothing free, no comparison.
  const banned =
    /excelência|excellen|\belite\b|classe mundial|world-class|confiança|trusted|prestigi|renomad|renowned|\bmelhor\b|\bbest\b|leading|líder|especialista|specialist|\bexpert|garant(imos|ido)|we guarantee|gratuit|\bgrátis\b|free of charge|free consultation|honorários|\bfees?\b|\bpreços?\b|\bprices?\b|meticais|\bsucessos?\b|\bsuccess(es|ful)?\b|years of experience|anos de experiência|#1/i;
  const wrongPt = /\bcontato|\bsetor|\bdireto\b|\bdiretamente|\bprojeto|\batual|\batuação|\batividade|\bequipe\b|\bendereço|\barquivo|\bvocê\b|\bexat|\bcorreção|\bproteção|\bseção|\bredação|\bação\b/i;
  for (const [path, a, b] of pairs(pt, en)) {
    for (const text of [a, b]) {
      expect(text, path).not.toMatch(banned);
      expect(text, path).not.toMatch(/[—–!]/);
    }
    expect(a, path).not.toMatch(wrongPt);
  }
});

test('titles and descriptions fit a search result', () => {
  for (const { meta } of [pt, en]) {
    const titles = Object.values(meta).map((entry) => entry.title);
    const descriptions = Object.values(meta).map((entry) => entry.description);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
    for (const title of titles) expect(`${title} | I.K Advogados`.length, title).toBeLessThanOrEqual(65);
    for (const text of descriptions) expect(text.length, text).toBeLessThanOrEqual(160);
  }
});

test('every area names the law it rests on, once, in both languages', () => {
  for (const area of areaKeys) {
    expect(laws[area].length, area).toBeGreaterThan(0);
    const cites = laws[area].map(({ cite }) => cite.pt);
    expect(new Set(cites).size).toBe(cites.length);
    for (const { cite } of laws[area]) expect(cite.pt.match(/\d+\/\d{2,4}/)?.[0], cite.pt).toBe(cite.en.match(/\d+\/\d{2,4}/)?.[0]);
  }
});

test('office status follows Maputo time', () => {
  // Maputo is two hours ahead of UTC.
  const at = (iso: string) => officeStatus(new Date(iso));
  expect(at('2026-12-21T06:00:00Z')).toEqual({ kind: 'open', closes: 'weekClose' }); // Monday 08:00
  expect(at('2026-12-21T05:59:00Z')).toEqual({ kind: 'closed', inDays: 0, weekday: 1, opens: 'weekOpen' });
  expect(at('2026-12-21T15:00:00Z')).toEqual({ kind: 'closed', inDays: 1, weekday: 2, opens: 'weekOpen' }); // Monday 17:00
  expect(at('2026-12-18T15:00:00Z')).toEqual({ kind: 'closed', inDays: 1, weekday: 6, opens: 'saturdayOpen' }); // Friday 17:00
  expect(at('2026-12-19T07:00:00Z')).toEqual({ kind: 'open', closes: 'saturdayClose' }); // Saturday 09:00
  expect(at('2026-12-19T11:00:00Z')).toEqual({ kind: 'closed', inDays: 2, weekday: 1, opens: 'weekOpen' }); // Saturday 13:00
  expect(at('2026-12-25T10:00:00Z')).toEqual({ kind: 'holiday' });
});

test('enquiry rules', () => {
  const now = new Date('2026-12-21T08:00:00Z');
  const consultation = { ...emptyEnquiry, area: 'civil', name: 'Ana', phone: '84 000 0000' };
  const check = (values: typeof consultation) => validateEnquiry('consultation', values, now);
  expect(check(consultation)).toEqual({});
  expect(check({ ...consultation, date: '2026-12-22' })).toEqual({});
  expect(check({ ...consultation, date: '2026-12-20' })).toEqual({ date: 'past' });
  expect(check({ ...consultation, date: '2026-12-27' })).toEqual({ date: 'sunday' });
  expect(check({ ...consultation, date: '27/12/2026' })).toEqual({ date: 'date' });
  expect(check({ ...consultation, phone: '' })).toEqual({ email: 'contact' });
  expect(check({ ...consultation, email: 'ana@' })).toEqual({ email: 'email' });
  expect(check({ ...consultation, phone: '12' })).toEqual({ phone: 'phone' });
  expect(check({ ...consultation, matter: 'veja www.example.com' })).toEqual({ matter: 'links' });
  expect(Object.keys(validateEnquiry('message', emptyEnquiry, now))).toEqual(['name', 'email', 'matter']);
  expect(Object.keys(validateEnquiry('internship', emptyEnquiry, now))).toEqual(['name', 'email', 'degree', 'matter']);
});
