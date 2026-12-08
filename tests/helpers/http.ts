import { NextRequest } from 'next/server';
import { DEMO_PASSWORD } from '@/db/seed/data';
import { POST as loginRoute } from '@/app/api/auth/login/route';
import { SESSION_COOKIE } from '@/modules/auth/cookie';

interface RequestOptions {
  method?: string;
  body?: unknown;
  cookie?: string;
  headers?: Record<string, string>;
}

export function request(path: string, options: RequestOptions = {}) {
  const { method = 'GET', body, cookie, headers = {} } = options;
  return new NextRequest(`http://localhost${path}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      ...(cookie ? { cookie } : {}),
      ...headers,
    },
  });
}

export const context = <P>(params: P) => ({ params: Promise.resolve(params) });
export const noParams = () => context({} as Record<string, never>);

export async function signIn(email = 'admin@example.com', password = DEMO_PASSWORD) {
  const response = await loginRoute(
    request('/api/auth/login', { method: 'POST', body: { email, password } }),
    noParams(),
  );
  const pattern = new RegExp(`${SESSION_COOKIE}=([^;]+)`);
  const token = response.headers.get('set-cookie')?.match(pattern)?.[1];
  if (!token) throw new Error(`Sign-in failed with status ${response.status}`);
  return `${SESSION_COOKIE}=${token}`;
}
