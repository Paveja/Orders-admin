import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/modules/auth/cookie';
import { revokeSession } from '@/modules/auth/session';
import { assertJson, userRoute } from '@/server/http';

export const POST = userRoute(({ request, db, token }) => {
  assertJson(request);
  revokeSession(db, token);
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(request, response);
  return response;
});
