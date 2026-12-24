'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { connection, same, tooMany } from '@/server/guard';
import { remove, setStatus, statuses, type Status } from '@/server/register';
import { registerPassword, signedIn, signIn, signOut } from '@/server/session';

export async function login(form: FormData) {
  const password = registerPassword();
  const typed = form.get('password');
  if (!password || typeof typed !== 'string') redirect('/registo?erro=errada');
  if (await tooMany(`login:${connection(await headers())}`, 8, 15)) redirect('/registo?erro=limite');
  if (!same(typed, password)) redirect('/registo?erro=errada');
  await signIn(password);
  redirect('/registo');
}

export async function logout() {
  await signOut();
  redirect('/registo');
}

/** Every action checks the session again: an action can be called without the page. */
async function entryId(form: FormData): Promise<string> {
  if (!(await signedIn())) redirect('/registo');
  const id = form.get('id');
  if (typeof id !== 'string' || !/^\d{1,18}$/.test(id)) throw new Error('Unknown entry.');
  return id;
}

export async function changeStatus(form: FormData) {
  const id = await entryId(form);
  const status = form.get('status');
  if (!(statuses as readonly unknown[]).includes(status)) throw new Error('Unknown status.');
  await setStatus(id, status as Status);
  revalidatePath('/registo');
}

export async function deleteEntry(form: FormData) {
  await remove(await entryId(form));
  revalidatePath('/registo');
}
