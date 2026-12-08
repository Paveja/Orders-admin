import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { getDb } from '@/db/client';
import { NotFoundError } from '@/lib/errors';
import { SESSION_COOKIE } from '@/modules/auth/cookie';
import { findSessionUser } from '@/modules/auth/session';

export const currentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return findSessionUser(getDb(), token);
});

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect('/login');
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== 'admin') redirect('/dashboard');
  return user;
}

/** Turns a missing record, or a malformed id in the URL, into the 404 page. */
export function loadOrNotFound<T>(id: string, load: (id: number) => T): T {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed < 1) notFound();
  try {
    return load(parsed);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}
