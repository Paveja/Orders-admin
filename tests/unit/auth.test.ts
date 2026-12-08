import { describe, expect, it } from 'vitest';
import { DEMO_PASSWORD } from '@/db/seed/data';
import { hashPassword, verifyPassword } from '@/modules/auth/password';
import {
  createSession,
  findSessionUser,
  revokeSession,
  SESSION_TTL_MS,
} from '@/modules/auth/session';
import { login } from '@/modules/auth/auth.service';
import { createTestDb, NOW } from '../helpers/db';

describe('passwords', () => {
  it('verifies the right password only', () => {
    const hash = hashPassword('correct horse battery');
    expect(verifyPassword('correct horse battery', hash)).toBe(true);
    expect(verifyPassword('wrong', hash)).toBe(false);
    expect(verifyPassword('wrong', 'garbage')).toBe(false);
  });
});

describe('sessions', () => {
  it('expires and can be revoked', () => {
    const db = createTestDb();
    const { token } = createSession(db, 1, NOW);
    expect(findSessionUser(db, token, NOW)?.email).toBe('admin@example.com');
    expect(findSessionUser(db, token, new Date(NOW.getTime() + SESSION_TTL_MS))).toBeNull();
    revokeSession(db, token);
    expect(findSessionUser(db, token, NOW)).toBeNull();
  });

  it('gives the same error for an unknown email and a wrong password', () => {
    const db = createTestDb();
    const unknown = () => login(db, { email: 'nobody@example.com', password: DEMO_PASSWORD });
    const wrong = () => login(db, { email: 'admin@example.com', password: 'nope' });
    expect(unknown).toThrow('Incorrect email or password.');
    expect(wrong).toThrow('Incorrect email or password.');
  });
});
