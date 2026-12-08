import { NextResponse } from 'next/server';
import { loginSchema } from '@/modules/auth/auth.schema';
import { login } from '@/modules/auth/auth.service';
import { setSessionCookie } from '@/modules/auth/cookie';
import { parseBody, publicRoute } from '@/server/http';

export const POST = publicRoute(async ({ request, db }) => {
  const { user, session } = login(db, await parseBody(request, loginSchema));
  const response = NextResponse.json({ user });
  setSessionCookie(request, response, session);
  return response;
});
