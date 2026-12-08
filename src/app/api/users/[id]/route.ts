import { NextResponse } from 'next/server';
import { updateUserSchema } from '@/modules/users/users.schema';
import { updateUser } from '@/modules/users/users.service';
import { adminRoute, parseBody, parseId } from '@/server/http';

export const PATCH = adminRoute<{ id: string }>(async ({ request, db, params, user }) => {
  const input = await parseBody(request, updateUserSchema);
  return NextResponse.json(updateUser(db, parseId(params.id), input, user.id));
});
