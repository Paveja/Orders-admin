import { NextResponse } from 'next/server';
import { getOrder } from '@/modules/orders/orders.service';
import { parseId, userRoute } from '@/server/http';

export const GET = userRoute<{ id: string }>(({ db, params }) =>
  NextResponse.json(getOrder(db, parseId(params.id))),
);
