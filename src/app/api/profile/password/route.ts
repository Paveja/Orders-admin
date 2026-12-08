import { NextResponse } from 'next/server';
import { changePasswordSchema } from '@/modules/users/users.schema';
import { changePassword } from '@/modules/users/users.service';
import { parseBody, userRoute } from '@/server/http';

export const POST = userRoute(async ({ request, db, user, token }) => {
  changePassword(db, user.id, await parseBody(request, changePasswordSchema), token);
  return NextResponse.json({ ok: true });
});
