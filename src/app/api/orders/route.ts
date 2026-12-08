import { NextResponse } from 'next/server';
import { createOrderSchema, listOrdersSchema } from '@/modules/orders/orders.schema';
import { createOrder, listOrders } from '@/modules/orders/orders.service';
import { parseBody, parseQuery, userRoute } from '@/server/http';

export const GET = userRoute(({ request, db }) =>
  NextResponse.json(listOrders(db, parseQuery(request, listOrdersSchema))),
);

export const POST = userRoute(async ({ request, db, user }) => {
  const input = await parseBody(request, createOrderSchema);
  return NextResponse.json(createOrder(db, input, user.id), { status: 201 });
});
