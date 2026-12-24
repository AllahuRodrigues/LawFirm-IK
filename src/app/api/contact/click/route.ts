import { after } from 'next/server';
import { referencePattern } from '@/lib/reference';
import { isLocale, resolvePage } from '@/lib/routes';
import { tidy } from '@/server/db';
import { connection, fromThisSite, readJson, tooMany } from '@/server/guard';
import { links, record, type Channel } from '@/server/register';

/**
 * Notes that someone opened a WhatsApp, phone or email link. It always gives the
 * same empty answer, since the visitor has already left for the other app.
 */
export async function POST(request: Request) {
  if (fromThisSite(request)) {
    const input = await readJson(request, 1_000);
    const entry = input && input !== 'tooLarge' ? readEntry(input) : null;
    if (entry && !(await tooMany(`click:${connection(request.headers)}`, 60, 1_440))) {
      await record(entry);
      after(tidy);
    }
  }
  return new Response(null, { status: 204 });
}

function readEntry({ reference, channel, page }: Record<string, unknown>) {
  if (typeof reference !== 'string' || typeof page !== 'string' || page.length > 100) return null;
  if (reference.match(referencePattern)?.[0] !== reference) return null;
  if (!(links as readonly unknown[]).includes(channel)) return null;
  const [, locale, ...slug] = page.split('/');
  if (!isLocale(locale) || !resolvePage(locale, slug)) return null;
  return { reference, channel: channel as Channel, locale, page };
}
