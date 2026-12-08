import { asc, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { users } from '@/db/schema';
import { ConflictError, NotFoundError, ValidationError } from '@/lib/errors';
import { hashPassword, verifyPassword } from '@/modules/auth/password';
import { revokeUserSessions } from '@/modules/auth/session';
import { createMailer, type Mailer } from '@/modules/mail/mailer';
import { welcomeEmail } from '@/modules/mail/templates';
import type {
  ChangePasswordInput,
  CreateUserInput,
  UpdateProfileInput,
  UpdateUserInput,
} from './users.schema';

/** The password hash never leaves this module. */
const publicColumns = {
  id: users.id,
  email: users.email,
  name: users.name,
  role: users.role,
  isActive: users.isActive,
  createdAt: users.createdAt,
};

export function listUsers(db: Db) {
  return db.select(publicColumns).from(users).orderBy(asc(users.name), asc(users.id)).all();
}

export function getUser(db: Db, id: number) {
  const user = db.select(publicColumns).from(users).where(eq(users.id, id)).get();
  if (!user) throw new NotFoundError('User');
  return user;
}

export function createUser(db: Db, input: CreateUserInput, mailer: Mailer = createMailer(db)) {
  const existing = db.select().from(users).where(eq(users.email, input.email)).get();
  if (existing) throw new ConflictError('A user with this email already exists.');

  const { password, ...profile } = input;
  const now = new Date();
  const created = db
    .insert(users)
    .values({ ...profile, passwordHash: hashPassword(password), createdAt: now, updatedAt: now })
    .returning(publicColumns)
    .get();
  mailer.send(welcomeEmail(created));
  return created;
}

export function updateUser(db: Db, id: number, input: UpdateUserInput, actorId: number) {
  if (id === actorId) {
    throw new ConflictError('You cannot change your own role or access.');
  }
  getUser(db, id);
  db.update(users)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(users.id, id))
    .run();
  if (input.isActive === false) revokeUserSessions(db, id);
  return getUser(db, id);
}

export function updateProfile(db: Db, userId: number, input: UpdateProfileInput) {
  db.update(users)
    .set({ name: input.name, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .run();
  return getUser(db, userId);
}

export function changePassword(
  db: Db,
  userId: number,
  input: ChangePasswordInput,
  currentToken: string,
) {
  const user = db.select().from(users).where(eq(users.id, userId)).get();
  if (!user) throw new NotFoundError('User');
  if (!verifyPassword(input.currentPassword, user.passwordHash)) {
    throw new ValidationError('Your current password is incorrect.', {
      currentPassword: ['Incorrect password.'],
    });
  }
  db.update(users)
    .set({ passwordHash: hashPassword(input.newPassword), updatedAt: new Date() })
    .where(eq(users.id, userId))
    .run();
  revokeUserSessions(db, userId, currentToken);
}
