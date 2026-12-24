import type { Content } from '@/content';
import { maputoDay } from './hours';
import { areaKeys } from './routes';

/** The three forms on the site. They share fields, checks, the API and the register. */
export const kinds = ['consultation', 'message', 'internship'] as const;
export type Kind = (typeof kinds)[number];

export const areaOptions = [...areaKeys, 'unsure'] as const;
export const modeKeys = ['office', 'video'] as const;
export const periodKeys = ['any', 'morning', 'afternoon'] as const;
export const languageKeys = ['pt', 'en', 'fr'] as const;

export interface EnquiryValues {
  area: string;
  mode: string;
  date: string;
  period: string;
  language: string;
  name: string;
  email: string;
  phone: string;
  place: string;
  degree: string;
  matter: string;
}

export type EnquiryField = keyof EnquiryValues;
export type EnquiryErrorCode = keyof Content['form']['errors'];
export type EnquiryErrors = Partial<Record<EnquiryField, EnquiryErrorCode>>;

export const emptyEnquiry: EnquiryValues = {
  area: '',
  mode: 'office',
  date: '',
  period: 'any',
  language: 'pt',
  name: '',
  email: '',
  phone: '',
  place: '',
  degree: '',
  matter: '',
};

export const enquiryFields = Object.keys(emptyEnquiry) as EnquiryField[];

/** What each form asks, in order. A consultation has three steps, the others one. */
export const formSteps: Record<Kind, EnquiryField[][]> = {
  consultation: [
    ['area', 'mode'],
    ['date', 'period', 'language'],
    ['name', 'email', 'phone', 'place', 'matter'],
  ],
  message: [['name', 'email', 'phone', 'matter']],
  internship: [['name', 'email', 'phone', 'degree', 'matter']],
};

export const maxLength: Partial<Record<EnquiryField, number>> = { name: 120, email: 200, phone: 40, place: 120, degree: 200, matter: 1200 };

/** Almost every unwanted message carries a link. A first contact never needs one. */
const webLink = /https?:|www\.|<a\s|\[url/i;

const includes = (list: readonly string[], value: string) => list.includes(value);

/** Used by the form and again by the API. Only looks at the fields that the form shows. */
export function validateEnquiry(kind: Kind, values: EnquiryValues, now = new Date()): EnquiryErrors {
  const errors: EnquiryErrors = {};
  const asked = new Set(formSteps[kind].flat());
  const email = values.email.trim();
  const phone = values.phone.trim();

  if (asked.has('area') && !includes(areaOptions, values.area)) errors.area = 'area';
  if (asked.has('mode') && !includes(modeKeys, values.mode)) errors.mode = 'choice';
  if (asked.has('date') && values.date) {
    const day = new Date(`${values.date}T12:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) || Number.isNaN(day.getTime())) errors.date = 'date';
    else if (values.date < maputoDay(now)) errors.date = 'past';
    else if (day.getUTCDay() === 0) errors.date = 'sunday';
  }
  if (asked.has('period') && !includes(periodKeys, values.period)) errors.period = 'choice';
  if (asked.has('language') && !includes(languageKeys, values.language)) errors.language = 'choice';
  if (values.name.trim().length < 2) errors.name = 'name';
  if (email && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(email)) errors.email = 'email';
  if (phone && phone.replace(/\D/g, '').length < 9) errors.phone = 'phone';
  if (!email && !phone) errors.email = 'contact';
  if (kind === 'internship' && values.degree.trim().length < 4) errors.degree = 'degree';
  if (kind !== 'consultation' && values.matter.trim().length < 5) errors.matter = 'matter';

  for (const [field, limit] of Object.entries(maxLength) as Array<[EnquiryField, number]>) {
    if (values[field].length > limit) errors[field] = 'tooLong';
  }
  for (const field of ['place', 'matter', 'name', 'phone', 'degree'] as const) {
    if (webLink.test(values[field])) errors[field] = 'links';
  }
  return errors;
}

/** The request as label and value pairs, for the summary, WhatsApp, email and register. */
export function describeEnquiry(kind: Kind, values: EnquiryValues, { form, areas }: Pick<Content, 'form' | 'areas'>, languageTag: string) {
  const asked = new Set(formSteps[kind].flat());
  const pick = (names: Record<string, string>, key: string) => names[key] ?? '';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(values.date)
    ? new Intl.DateTimeFormat(languageTag, { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(`${values.date}T12:00:00Z`))
    : '';
  const rows: Array<[EnquiryField, label: string, value: string]> = [
    ['area', form.area, values.area === 'unsure' ? form.areaUnsure : (areas.items[values.area as keyof typeof areas.items]?.name ?? '')],
    ['mode', form.mode, form.modes[values.mode as keyof typeof form.modes]?.name ?? ''],
    ['date', form.date, date || form.anyDay],
    ['period', form.period, pick(form.periods, values.period)],
    ['language', form.language, pick(form.languages, values.language)],
    ['place', form.place, values.place.trim()],
    ['degree', form.degree, values.degree.trim()],
  ];
  return rows.filter(([field]) => asked.has(field)).map(([, label, value]): [string, string] => [label, value]);
}
