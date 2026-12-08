import { NextResponse } from 'next/server';
import { updateOrderStatusSchema } from '@/modules/orders/orders.schema';
import { updateOrderStatus } from '@/modules/orders/orders.service';
import { parseBody, parseId, userRoute } from '@/server/http';

export const PATCH = userRoute<{ id: string }>(async ({ request, db, params, user }) => {
  const { status } = await parseBody(request, updateOrderStatusSchema);
  return NextResponse.json(updateOrderStatus(db, parseId(params.id), status, user.id));
});
