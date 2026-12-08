import { NextResponse } from 'next/server';
import { createUserSchema } from '@/modules/users/users.schema';
import { createUser, listUsers } from '@/modules/users/users.service';
import { adminRoute, parseBody } from '@/server/http';

export const GET = adminRoute(({ db }) => NextResponse.json({ items: listUsers(db) }));

export const POST = adminRoute(async ({ request, db }) => {
  const input = await parseBody(request, createUserSchema);
  return NextResponse.json(createUser(db, input), { status: 201 });
});
