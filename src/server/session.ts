import 'server-only';
import { cookies } from 'next/headers';
import { site } from '@/lib/site';
import { hasDatabase } from './db';
import { same, sign } from './guard';

const NAME = 'registo';
const HOURS = 12;

/** The register stays closed until it has a database and a password that is hard to guess. */
export function registerPassword(): string | null {
  const password = process.env.REGISTER_PASSWORD ?? '';
  return hasDatabase() && password.length >= 12 ? password : null;
}

export const registerAddress = () => (registerPassword() ? `${site.url}/registo` : undefined);

/** Bound to the password, so that changing it ends every session. */
const seal = (expires: string, password: string) => sign('register', `${expires}\n${password}`);

export async function signedIn(): Promise<boolean> {
  const password = registerPassword();
  const [expires, signature] = (await cookies()).get(NAME)?.value.split('.') ?? [];
  return Boolean(password && signature) && Number(expires) > Date.now() && same(signature, seal(expires, password!));
}

export async function signIn(password: string): Promise<void> {
  const expires = String(Date.now() + HOURS * 3_600_000);
  (await cookies()).set(NAME, `${expires}.${seal(expires, password)}`, {
    path: '/registo',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: HOURS * 3_600,
  });
}

export async function signOut(): Promise<void> {
  (await cookies()).delete({ name: NAME, path: '/registo' });
}
