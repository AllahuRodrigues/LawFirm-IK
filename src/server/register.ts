import 'server-only';
import { kinds } from '@/lib/enquiry';
import { hasDatabase, query } from './db';

/** Links that were opened. What is sent through a form is recorded under the kind of form. */
export const links = ['whatsapp', 'phone', 'email'] as const;
export const channels = [...kinds, ...links] as const;
export const statuses = ['new', 'answered', 'won', 'lost', 'spam'] as const;
export type Channel = (typeof channels)[number];
export type Status = (typeof statuses)[number];

export interface Enquiry extends Record<string, unknown> {
  id: string;
  reference: string;
  created_at: Date;
  channel: Channel;
  status: Status;
  locale: string;
  page: string;
  /** Whether the email reached the company. Null for contacts that send none. */
  delivered: boolean | null;
  name: string;
  email: string;
  phone: string;
  details: Array<[label: string, value: string]>;
}

type NewEnquiry = Pick<Enquiry, 'reference' | 'channel' | 'locale' | 'page'> & Partial<Pick<Enquiry, 'delivered' | 'name' | 'email' | 'phone' | 'details'>>;

/** Never throws: a contact must not be lost because the register is down. */
export async function record(entry: NewEnquiry): Promise<void> {
  if (!hasDatabase()) return;
  const { reference, channel, locale, page, delivered = null, name = '', email = '', phone = '', details = [] } = entry;
  try {
    await query(
      `insert into enquiries (reference, channel, locale, page, delivered, name, email, phone, details)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb) on conflict (reference) do nothing`,
      [reference, channel, locale, page, delivered, name, email, phone, JSON.stringify(details)],
    );
  } catch (error) {
    // The message only: the full error can quote what the visitor wrote.
    console.error(`${reference} is not in the register:`, error instanceof Error ? error.message : 'unknown error');
  }
}

export async function markDelivered(reference: string): Promise<void> {
  if (!hasDatabase()) return;
  await query('update enquiries set delivered = true where reference = $1', [reference]).catch((error) =>
    console.error(`${reference} was sent, but the register does not say so:`, error),
  );
}

export const pageSize = 40;

/** Requests from the form, or clicks on the contact links, newest first. */
export async function list({ clicks, search, page }: { clicks: boolean; search: string; page: number }): Promise<{ rows: Enquiry[]; more: boolean }> {
  const rows = await query<Enquiry>(
    `select id::text, reference, created_at, channel, status, locale, page, delivered, name, email, phone, details
     from enquiries
     where (channel in ('whatsapp', 'phone', 'email')) = $1
       and ($2 = '' or position(lower($2) in lower(concat_ws(' ', reference, name, email, phone))) > 0)
     order by created_at desc, id desc limit $3 offset $4`,
    [clicks, search, pageSize + 1, page * pageSize],
  );
  return { rows: rows.slice(0, pageSize), more: rows.length > pageSize };
}

export async function everything(): Promise<Enquiry[]> {
  return query<Enquiry>('select id::text, reference, created_at, channel, status, locale, page, delivered, name, email, phone, details from enquiries order by created_at desc');
}

/** How many contacts came by each channel in the last 30 days, without those marked as spam. */
export async function lastMonth(): Promise<Record<Channel, number>> {
  const rows = await query<{ channel: Channel; total: number }>(
    "select channel, count(*)::int as total from enquiries where created_at > now() - interval '30 days' and status <> 'spam' group by channel",
  );
  return { consultation: 0, message: 0, internship: 0, whatsapp: 0, phone: 0, email: 0, ...Object.fromEntries(rows.map(({ channel, total }) => [channel, total])) };
}

export async function setStatus(id: string, status: Status): Promise<void> {
  await query('update enquiries set status = $2 where id = $1::bigint', [id, status]);
}

export async function remove(id: string): Promise<void> {
  await query('delete from enquiries where id = $1::bigint', [id]);
}
