import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { users } from '@/db/schema';
import { UnauthorizedError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import type { LoginInput } from './auth.schema';
import { hashPassword, verifyPassword } from './password';
import { createSession, type SessionUser } from './session';

// Verified when the email is unknown, so both failures take the same time.
const DUMMY_HASH = hashPassword('not-a-real-password');

export function login(db: Db, { email, password }: LoginInput) {
  const user = db.select().from(users).where(eq(users.email, email)).get();
  const passwordMatches = verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !user.isActive || !passwordMatches) {
    logger.warn('Failed sign-in', { email });
    throw new UnauthorizedError('Incorrect email or password.');
  }

  const sessionUser: SessionUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
  return { user: sessionUser, session: createSession(db, user.id) };
}
