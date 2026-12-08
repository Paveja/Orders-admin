import type { NextRequest, NextResponse } from 'next/server';

export const SESSION_COOKIE = 'oa_session';

function isHttps(request: NextRequest): boolean {
  const forwarded = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  return (forwarded ?? request.nextUrl.protocol.replace(':', '')) === 'https';
}

/**
 * Over HTTPS the cookie is partitioned and cross-site so the app also works inside an
 * embedded preview. Cross-site writes stay blocked: the API only accepts JSON bodies.
 */
function cookieOptions(request: NextRequest) {
  const secure = isHttps(request);
  return {
    httpOnly: true,
    path: '/',
    secure,
    sameSite: secure ? ('none' as const) : ('lax' as const),
    partitioned: secure,
  };
}

export function setSessionCookie(
  request: NextRequest,
  response: NextResponse,
  session: { token: string; expiresAt: Date },
) {
  response.cookies.set(SESSION_COOKIE, session.token, {
    ...cookieOptions(request),
    expires: session.expiresAt,
  });
}

export function clearSessionCookie(request: NextRequest, response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions(request), maxAge: 0 });
}
