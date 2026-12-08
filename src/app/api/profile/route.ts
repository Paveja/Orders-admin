import { NextResponse } from 'next/server';
import { updateProfileSchema } from '@/modules/users/users.schema';
import { getUser, updateProfile } from '@/modules/users/users.service';
import { parseBody, userRoute } from '@/server/http';

export const GET = userRoute(({ db, user }) => NextResponse.json(getUser(db, user.id)));

export const PATCH = userRoute(async ({ request, db, user }) => {
  const input = await parseBody(request, updateProfileSchema);
  return NextResponse.json(updateProfile(db, user.id, input));
});
