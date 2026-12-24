import 'server-only';
import { getContent } from '@/content';
import { describeEnquiry, type EnquiryValues, type Kind } from '@/lib/enquiry';
import { languageTag, type Locale } from '@/lib/routes';
import { site } from '@/lib/site';

interface Email {
  to: string;
  subject: string;
  replyTo?: string;
  intro: string[];
  rows: Array<[string, string]>;
  links?: Array<[text: string, url: string]>;
  outro?: string[];
}

export const kindNames: Record<Kind, string> = { consultation: 'Pedido de consulta', message: 'Mensagem', internship: 'Candidatura a estágio' };

/** The answers as label and value pairs, in the language of the reader. */
export function enquiryRows(kind: Kind, values: EnquiryValues, locale: Locale): Array<[string, string]> {
  return describeEnquiry(kind, values, getContent(locale), languageTag[locale]).filter(([, value]) => value);
}

/** Digits for a wa.me link. Nine digits starting with 8 are a Mozambican mobile number. */
export function whatsappDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (/^8\d{8}$/.test(digits)) return `258${digits}`;
  if (digits.startsWith('00')) return digits.slice(2);
  return phone.trim().startsWith('+') || digits.startsWith('258') ? digits : '';
}

export const maputoTime = (date: Date) => new Intl.DateTimeFormat('pt-PT', { dateStyle: 'short', timeStyle: 'short', timeZone: site.timeZone }).format(date);

export function firmEmail(kind: Kind, values: EnquiryValues, reference: string, locale: Locale, registerUrl?: string): Email {
  const { form } = getContent('pt');
  const name = values.name.replace(/\s+/g, ' ');
  const digits = whatsappDigits(values.phone);
  const rows: Array<[string, string]> = [
    [form.name, name],
    [form.email, values.email],
    [form.phone, values.phone],
    ...enquiryRows(kind, values, 'pt'),
    [form.matter[kind], values.matter],
    ['Escreveu em', locale === 'pt' ? 'Português' : 'Inglês'],
  ];
  return {
    to: process.env.ENQUIRY_TO || site.email,
    subject: `[Site] ${kindNames[kind]} de ${name} (${reference})`,
    replyTo: values.email || undefined,
    intro: [`Chegou pelo site ${new URL(site.url).host.replace('www.', '')}, em ${maputoTime(new Date())}, hora de Maputo.`, `Referência: ${reference}`],
    rows: rows.filter(([, value]) => value),
    links: [
      ...(digits ? ([['Responder por WhatsApp', `https://wa.me/${digits}?text=${encodeURIComponent(replyText(name, reference, locale))}`]] as Array<[string, string]>) : []),
      ...(registerUrl ? ([['Abrir o registo de pedidos', registerUrl]] as Array<[string, string]>) : []),
    ],
    outro: [
      ...(kind === 'consultation' ? ['O dia indicado é uma preferência. A consulta só fica marcada quando a confirmar com a pessoa.'] : []),
      ...(values.email ? ['Se responder a este email, a resposta vai para quem escreveu.'] : []),
      'Os dados acima foram escritos por quem visitou o site e não foram confirmados.',
    ],
  };
}

const replyText = (name: string, reference: string, locale: Locale) =>
  locale === 'pt' ? `Bom dia, ${name}. Recebemos o seu contacto ${reference} na ${site.name}.` : `Hello ${name}. We received your enquiry ${reference} at ${site.name}.`;

/** Nothing the visitor typed is repeated, so the form cannot be used to send someone a message. */
export function visitorEmail(kind: Kind, values: EnquiryValues, reference: string, locale: Locale): Email {
  const { form, common } = getContent(locale);
  return {
    to: values.email,
    subject: `${form.sent[kind].title}: ${reference}`,
    intro: [`${form.reference}: ${reference}`, form.sent[kind].text],
    rows: enquiryRows(kind, { ...values, place: '', degree: '' }, locale),
    outro: [form.relationship, `${site.name}, ${site.address.street}, ${site.address.district}, ${common.cityCountry}`, `${site.phone.display}, ${site.email}`],
  };
}

export async function sendEmail(key: string, email: Email) {
  const response = await fetch(process.env.RESEND_API_URL || 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM || `${site.name} <site@ikadvogados.org>`,
      to: [email.to],
      subject: email.subject,
      reply_to: email.replyTo,
      html: toHtml(email),
      text: toText(email),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend answered ${response.status}: ${await response.text()}`);
}

const escapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => escapes[character]);

function toHtml({ intro, rows, links = [], outro = [] }: Email): string {
  const paragraph = (line: string) => `<p style="margin:0 0 12px">${escapeHtml(line)}</p>`;
  const row = ([label, value]: [string, string]) =>
    `<tr><td style="padding:9px 16px 9px 0;border-top:1px solid #c6c5c0;color:#565b66;vertical-align:top;width:38%">${escapeHtml(label)}</td>` +
    `<td style="padding:9px 0;border-top:1px solid #c6c5c0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`;
  const link = ([text, url]: [string, string]) => `<p style="margin:0 0 12px"><a href="${escapeHtml(url)}" style="color:#b4340f;font-weight:bold">${escapeHtml(text)}</a></p>`;
  return (
    `<div style="font:16px/1.5 Arial,sans-serif;color:#15171d;max-width:560px">` +
    `<p style="margin:0 0 20px;padding:0 0 14px;border-bottom:4px solid #c93c14;font:bold 20px Arial,sans-serif">${escapeHtml(site.name)}</p>` +
    `${intro.map(paragraph).join('')}<table style="border-collapse:collapse;width:100%;margin:8px 0 20px">${rows.map(row).join('')}</table>` +
    `${links.map(link).join('')}${outro.map(paragraph).join('')}</div>`
  );
}

function toText({ intro, rows, links = [], outro = [] }: Email): string {
  return [...intro, '', ...rows.map(([label, value]) => `${label}: ${value}`), '', ...links.map(([text, url]) => `${text}: ${url}`), '', ...outro].join('\n').trim();
}
