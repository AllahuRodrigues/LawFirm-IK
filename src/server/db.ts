import 'server-only';
import { Pool } from 'pg';
import { site } from '@/lib/site';

type Row = Record<string, unknown>;
type Query = <T extends Row = Row>(text: string, values?: unknown[]) => Promise<T[]>;

/**
 * The lock stops two servers that start together from creating the tables at once.
 * Row level security has no policies on purpose: the owner still reads and writes,
 * and hosts that publish tables over HTTP, such as Supabase, show nothing.
 */
const schema = `
begin;
select pg_advisory_xact_lock(727402);
create table if not exists enquiries (
  id bigint generated always as identity primary key,
  reference text not null unique,
  created_at timestamptz not null default now(),
  channel text not null check (channel in ('consultation', 'message', 'internship', 'whatsapp', 'phone', 'email')),
  status text not null default 'new' check (status in ('new', 'answered', 'won', 'lost', 'spam')),
  locale text not null,
  page text not null,
  delivered boolean,
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  details jsonb not null default '[]'
);
create index if not exists enquiries_created on enquiries (created_at desc);
create table if not exists attempts (key text not null, created_at timestamptz not null default now());
create index if not exists attempts_key on attempts (key, created_at);
create table if not exists used_tokens (id text primary key, created_at timestamptz not null default now());
alter table enquiries enable row level security;
alter table attempts enable row level security;
alter table used_tokens enable row level security;
commit;`;

/** Shared by every route in this process, each of which is bundled apart. */
const shared = globalThis as typeof globalThis & { registerDb?: Promise<Query>; registerTidied?: number };

export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

async function open(url: string): Promise<Query> {
  if (url.startsWith('pglite:')) {
    // A database inside the process, for development and tests only.
    const { PGlite } = await import('@electric-sql/pglite');
    const lite = await PGlite.create(url.slice('pglite:'.length));
    await lite.exec(schema);
    return async <T extends Row>(text: string, values?: unknown[]) => (await lite.query<T>(text, values)).rows;
  }
  const pool = new Pool({ connectionString: url, max: 3, connectionTimeoutMillis: 5_000, query_timeout: 8_000, allowExitOnIdle: true });
  pool.on('error', (error) => console.error('Database connection lost:', error.message));
  await pool.query(schema);
  return async <T extends Row>(text: string, values?: unknown[]) => (await pool.query<T>(text, values)).rows;
}

/** Throws when there is no database or it does not answer. Callers decide what that means. */
export async function query<T extends Row = Row>(text: string, values?: unknown[]): Promise<T[]> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set.');
  shared.registerDb ??= open(url).catch((error) => {
    shared.registerDb = undefined;
    throw error;
  });
  return (await shared.registerDb)<T>(text, values);
}

/** Keeps the promises made on the privacy page. Runs at most once an hour. */
export async function tidy(): Promise<void> {
  if (!hasDatabase() || Date.now() - (shared.registerTidied ?? 0) < 3_600_000) return;
  shared.registerTidied = Date.now();
  try {
    await query('delete from enquiries where created_at < now() - make_interval(months => $1::int)', [site.retentionMonths]);
    await query("delete from attempts where created_at < now() - interval '1 day'");
    await query("delete from used_tokens where created_at < now() - interval '1 day'");
  } catch (error) {
    shared.registerTidied = 0;
    console.error('Old records were not deleted:', error);
  }
}
