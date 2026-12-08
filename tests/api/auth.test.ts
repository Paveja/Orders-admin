import { beforeEach, describe, expect, it } from 'vitest';
import { POST as login } from '@/app/api/auth/login/route';
import { POST as logout } from '@/app/api/auth/logout/route';
import { GET as me } from '@/app/api/auth/me/route';
import { POST as changePassword } from '@/app/api/profile/password/route';
import { setDbForTests } from '@/db/client';
import { DEMO_PASSWORD } from '@/db/seed/data';
import { createTestDb } from '../helpers/db';
import { noParams, request, signIn } from '../helpers/http';

beforeEach(() => setDbForTests(createTestDb()));

const getMe = (cookie?: string) => me(request('/api/auth/me', { cookie }), noParams());

describe('auth API', () => {
  it('signs in, reads the current user and signs out', async () => {
    const cookie = await signIn();
    expect((await getMe(cookie)).status).toBe(200);

    const response = await logout(
      request('/api/auth/logout', { method: 'POST', body: {}, cookie }),
      noParams(),
    );
    expect(response.status).toBe(200);
    expect((await getMe(cookie)).status).toBe(401);
  });

  it('uses a cross-site cookie only over HTTPS', async () => {
    const body = { email: 'admin@example.com', password: DEMO_PASSWORD };
    const send = (headers: Record<string, string>) =>
      login(request('/api/auth/login', { method: 'POST', body, headers }), noParams());

    expect((await send({})).headers.get('set-cookie')).toMatch(/SameSite=lax/i);
    const secure = (await send({ 'x-forwarded-proto': 'https' })).headers.get('set-cookie');
    expect(secure).toMatch(/SameSite=none/i);
    expect(secure).toMatch(/Secure/i);
  });

  it('rejects a body that is not JSON', async () => {
    const response = await login(
      request('/api/auth/login', { method: 'POST', headers: { 'content-type': 'text/plain' } }),
      noParams(),
    );
    expect(response.status).toBe(415);
  });

  it('changes the password and signs out other sessions', async () => {
    const other = await signIn();
    const current = await signIn();
    const response = await changePassword(
      request('/api/profile/password', {
        method: 'POST',
        cookie: current,
        body: { currentPassword: DEMO_PASSWORD, newPassword: 'a-new-long-password' },
      }),
      noParams(),
    );
    expect(response.status).toBe(200);
    expect((await getMe(current)).status).toBe(200);
    expect((await getMe(other)).status).toBe(401);
    await expect(signIn('admin@example.com', 'a-new-long-password')).resolves.toBeTruthy();
  });
});
