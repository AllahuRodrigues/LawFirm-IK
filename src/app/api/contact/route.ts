import { after, NextResponse } from 'next/server';
import { emptyEnquiry, enquiryFields, formSteps, kinds, validateEnquiry, type EnquiryErrors, type EnquiryValues, type Kind } from '@/lib/enquiry';
import { createReference } from '@/lib/reference';
import { href, isLocale, type Locale, type PageKey } from '@/lib/routes';
import { tidy } from '@/server/db';
import { enquiryRows, firmEmail, sendEmail, visitorEmail } from '@/server/email';
import { checkToken, code, connection, emailDomainExists, fromThisSite, issueToken, readJson, spendToken, tooMany } from '@/server/guard';
import { markDelivered, record } from '@/server/register';
import { registerAddress } from '@/server/session';

export const dynamic = 'force-dynamic';

/** What the form reacts to. `expired` means: ask for a new token and try once more. */
type Failure = 'forbidden' | 'invalid' | 'expired' | 'limited' | 'unavailable' | 'failed';
const fail = (reason: Failure, status: number, errors?: EnquiryErrors) => NextResponse.json({ ok: false, code: reason, errors }, { status });

const formPage: Record<Kind, PageKey> = { consultation: 'consultation', message: 'contact', internship: 'careers' };

/** A single-use pass that the form sends back with the request. */
export function GET() {
  after(tidy);
  return NextResponse.json({ token: issueToken() }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  if (!fromThisSite(request)) return fail('forbidden', 403);
  const input = await readJson(request, 16_000);
  if (input === 'tooLarge') return fail('invalid', 413);
  if (!input || input.website) return fail('invalid', 400);

  const kind = kinds.find((name) => name === input.kind);
  if (!kind) return fail('invalid', 400);
  const locale: Locale = typeof input.locale === 'string' && isLocale(input.locale) ? input.locale : 'pt';
  const values = readValues(kind, input);
  const errors = validateEnquiry(kind, values);
  if (Object.keys(errors).length > 0) return fail('invalid', 400, errors);
  if (!checkToken(input.token)) return fail('expired', 409);

  // Many phones in Mozambique share one address, so the limit per address is loose.
  const caller = connection(request.headers);
  if ((await tooMany(`form:${caller}`, 8, 10)) || (await tooMany(`form-day:${caller}`, 40, 1_440))) return fail('limited', 429);
  if (values.email && !(await emailDomainExists(values.email))) return fail('invalid', 400, { email: 'emailDomain' });
  if (!(await spendToken(input.token))) return fail('expired', 409);

  const reference = createReference();
  const { name, email, phone, matter } = values;
  const details = enquiryRows(kind, values, 'pt');
  await record({
    reference,
    channel: kind,
    locale,
    page: href(locale, formPage[kind]),
    delivered: false,
    name,
    email,
    phone,
    details: matter ? [...details, ['Mensagem', matter]] : details,
  });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error(`${reference} not sent: RESEND_API_KEY is not set.`);
    return fail('unavailable', 503);
  }
  try {
    await sendEmail(key, firmEmail(kind, values, reference, locale, registerAddress()));
  } catch (error) {
    console.error(`${reference} not sent:`, error);
    return fail('failed', 502);
  }

  // The firm has the request by now. What follows can fail without the visitor being told.
  after(async () => {
    await markDelivered(reference);
    if (email && !(await tooMany(`copy:${code('email', email.toLowerCase())}`, 3, 1_440))) {
      await sendEmail(key, visitorEmail(kind, values, reference, locale)).catch((error) => console.error(`Confirmation for ${reference} not sent:`, error));
    }
    await tidy();
  });
  return NextResponse.json({ ok: true, reference });
}

/** Characters no one types: the database refuses some, others make text read backwards. */
const invisible = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;

/** Reads only the fields that this form shows. The rest keep their first value. */
function readValues(kind: Kind, input: Record<string, unknown>): EnquiryValues {
  const values = { ...emptyEnquiry };
  const asked = new Set(formSteps[kind].flat());
  for (const field of enquiryFields) {
    const value = input[field];
    if (asked.has(field) && typeof value === 'string') values[field] = value.replace(invisible, '').trim();
  }
  return values;
}
