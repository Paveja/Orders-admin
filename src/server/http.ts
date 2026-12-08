import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getDb, type Db } from '@/db/client';
import { AppError, ForbiddenError, UnauthorizedError, ValidationError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { SESSION_COOKIE } from '@/modules/auth/cookie';
import { findSessionUser, type SessionUser } from '@/modules/auth/session';

type RouteContext<P> = { params: Promise<P> };

interface HandlerArgs<P> {
  request: NextRequest;
  db: Db;
  params: P;
}

interface UserHandlerArgs<P> extends HandlerArgs<P> {
  user: SessionUser;
  token: string;
}

type Handler<A> = (args: A) => Response | Promise<Response>;

function errorResponse(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message, details: error.details } },
      { status: error.status },
    );
  }
  logger.error('Unhandled request error', {
    error: error instanceof Error ? error.stack : String(error),
  });
  return NextResponse.json(
    { error: { code: 'internal_error', message: 'Something went wrong.' } },
    { status: 500 },
  );
}

export function publicRoute<P = Record<string, never>>(handler: Handler<HandlerArgs<P>>) {
  return async (request: NextRequest, context: RouteContext<P>): Promise<Response> => {
    try {
      return await handler({ request, db: getDb(), params: await context.params });
    } catch (error) {
      return errorResponse(error);
    }
  };
}

export function userRoute<P = Record<string, never>>(handler: Handler<UserHandlerArgs<P>>) {
  return publicRoute<P>((args) => {
    const token = args.request.cookies.get(SESSION_COOKIE)?.value;
    const user = findSessionUser(args.db, token);
    if (!user || !token) throw new UnauthorizedError();
    return handler({ ...args, user, token });
  });
}

export function adminRoute<P = Record<string, never>>(handler: Handler<UserHandlerArgs<P>>) {
  return userRoute<P>((args) => {
    if (args.user.role !== 'admin') throw new ForbiddenError();
    return handler(args);
  });
}

function validate<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const result = schema.safeParse(value);
  if (!result.success) {
    const { fieldErrors, formErrors } = z.flattenError(result.error);
    const fields = fieldErrors as Record<string, string[] | undefined>;
    const message = formErrors[0] ?? Object.values(fields)[0]?.[0] ?? 'Invalid request.';
    throw new ValidationError(message, fields);
  }
  return result.data;
}

export async function parseBody<S extends z.ZodType>(request: NextRequest, schema: S) {
  assertJson(request);
  const body: unknown = await request.json().catch(() => {
    throw new ValidationError('The request body is not valid JSON.');
  });
  return validate(schema, body);
}

/** Browsers cannot send this content type cross-site without a CORS preflight. */
export function assertJson(request: NextRequest) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    throw new AppError(415, 'unsupported_media_type', 'Send the request as JSON.');
  }
}

export function parseQuery<S extends z.ZodType>(request: NextRequest, schema: S) {
  return validate(schema, Object.fromEntries(request.nextUrl.searchParams));
}

export function parseId(value: string): number {
  return validate(z.coerce.number().int().positive('Invalid id.'), value);
}
