import { createHash, randomBytes } from 'node:crypto';
import { and, eq, lt, ne } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { sessions, users, type UserRole } from '@/db/schema';

export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export function createSession(db: Db, userId: number, now = new Date()) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
  db.delete(sessions).where(lt(sessions.expiresAt, now)).run();
  db.insert(sessions)
    .values({ id: hashToken(token), userId, expiresAt, createdAt: now })
    .run();
  return { token, expiresAt };
}

export function findSessionUser(
  db: Db,
  token: string | undefined,
  now = new Date(),
): SessionUser | null {
  if (!token) return null;
  const row = db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      isActive: users.isActive,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.id, hashToken(token)))
    .get();
  if (!row || !row.isActive || row.expiresAt <= now) return null;
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export function revokeSession(db: Db, token: string) {
  db.delete(sessions)
    .where(eq(sessions.id, hashToken(token)))
    .run();
}

/** Signs a user out everywhere, optionally keeping the session making the request. */
export function revokeUserSessions(db: Db, userId: number, keepToken?: string) {
  const owned = eq(sessions.userId, userId);
  db.delete(sessions)
    .where(keepToken ? and(owned, ne(sessions.id, hashToken(keepToken))) : owned)
    .run();
}
