import { NextResponse } from 'next/server';
import { getCustomer } from '@/modules/customers/customers.service';
import { parseId, userRoute } from '@/server/http';

export const GET = userRoute<{ id: string }>(({ db, params }) =>
  NextResponse.json(getCustomer(db, parseId(params.id))),
);
