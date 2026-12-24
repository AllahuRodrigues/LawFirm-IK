import 'server-only';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Resolver } from 'node:dns/promises';
import { hasDatabase, query } from './db';

interface Memory {
  secret?: string;
  attempts: Map<string, number[]>;
  tokens: Map<string, number>;
}
const shared = globalThis as typeof globalThis & { guard?: Memory };
const memory: Memory = (shared.guard ??= { attempts: new Map(), tokens: new Map() });

function secret(): string {
  return process.env.FORM_SECRET || process.env.RESEND_API_KEY || (memory.secret ??= randomBytes(32).toString('hex'));
}

/** `purpose` keeps a signature made for one thing from being used for another. */
export function sign(purpose: string, value: string): string {
  return createHmac('sha256', secret()).update(`${purpose}\n${value}`).digest('base64url');
}

export function same(a: string, b: string): boolean {
  const [x, y] = [a, b].map((value) => createHmac('sha256', 'compare').update(value).digest());
  return timingSafeEqual(x, y);
}

/** A browser always says where a POST comes from. A script on another site cannot change it. */
export function fromThisSite(request: Request): boolean {
  const origin = request.headers.get('origin');
  try {
    return Boolean(origin) && new URL(origin!).host === request.headers.get('host');
  } catch {
    return false;
  }
}

/** Reads the body as an object, giving up as soon as it is larger than `limit` bytes. */
export async function readJson(request: Request, limit: number): Promise<Record<string, unknown> | 'tooLarge' | null> {
  if (Number(request.headers.get('content-length')) > limit) return 'tooLarge';
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of (request.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > limit) return 'tooLarge';
    chunks.push(chunk);
  }
  try {
    const value: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * A code for the caller's connection. It changes every day and cannot be turned
 * back into an address without the secret. Vercel overwrites this header, so a
 * visitor cannot choose it. Another host must do the same.
 */
export function connection(headers: Headers): string {
  const address = headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
  return code('address', address);
}

export function code(kind: string, value: string): string {
  return sign(`limit:${kind}`, `${new Date().toISOString().slice(0, 10)} ${value}`).slice(0, 24);
}

/** Counts this attempt and says whether there were already `limit` in the last `minutes`. */
export async function tooMany(key: string, limit: number, minutes: number): Promise<boolean> {
  if (hasDatabase()) {
    try {
      const [{ before }] = await query<{ before: number }>(
        `with added as (insert into attempts (key) values ($1))
         select count(*)::int as before from attempts where key = $1 and created_at > now() - make_interval(mins => $2::int)`,
        [key, minutes],
      );
      return before >= limit;
    } catch (error) {
      console.error('Counting attempts in memory:', error);
    }
  }
  const since = Date.now() - minutes * 60_000;
  const recent = (memory.attempts.get(key) ?? []).filter((time) => time > since);
  if (memory.attempts.size > 5_000) memory.attempts.clear();
  memory.attempts.set(key, [...recent, Date.now()]);
  return recent.length >= limit;
}

const TOKEN_LIFE = 2 * 3_600_000;
/** Nobody fills in the form faster than this. Scripts do. */
export const TOKEN_WAIT = 3_000;

export function issueToken(): string {
  const body = `${Date.now().toString(36)}.${randomBytes(12).toString('base64url')}`;
  return `${body}.${sign('form', body)}`;
}

/** True for a token this server signed, old enough to be a person's and not out of date. */
export function checkToken(token: unknown): token is string {
  if (typeof token !== 'string' || token.length > 200) return false;
  const [time, id, signature, ...rest] = token.split('.');
  if (!signature || rest.length || !same(signature, sign('form', `${time}.${id}`))) return false;
  const age = Date.now() - parseInt(time, 36);
  return age >= TOKEN_WAIT && age < TOKEN_LIFE;
}

/** Each token sends one request. False when it was used before. */
export async function spendToken(token: string): Promise<boolean> {
  const id = token.split('.')[1];
  if (hasDatabase()) {
    try {
      return (await query('insert into used_tokens (id) values ($1) on conflict do nothing returning id', [id])).length === 1;
    } catch (error) {
      console.error('Checking tokens in memory:', error);
    }
  }
  for (const [old, time] of memory.tokens) if (Date.now() - time > TOKEN_LIFE) memory.tokens.delete(old);
  if (memory.tokens.has(id)) return false;
  memory.tokens.set(id, Date.now());
  return true;
}

/** False only when the domain is known not to exist. A slow answer never blocks anyone. */
export async function emailDomainExists(email: string): Promise<boolean> {
  try {
    await new Resolver({ timeout: 2_000, tries: 1 }).resolveMx(email.slice(email.lastIndexOf('@') + 1));
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== 'ENOTFOUND';
  }
}
