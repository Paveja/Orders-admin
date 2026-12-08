import { NextResponse } from 'next/server';
import { paginationSchema } from '@/lib/pagination';
import { createCustomerSchema } from '@/modules/customers/customers.schema';
import { createCustomer, listCustomers } from '@/modules/customers/customers.service';
import { parseBody, parseQuery, userRoute } from '@/server/http';

export const GET = userRoute(({ request, db }) =>
  NextResponse.json(listCustomers(db, parseQuery(request, paginationSchema))),
);

export const POST = userRoute(async ({ request, db }) => {
  const input = await parseBody(request, createCustomerSchema);
  return NextResponse.json(createCustomer(db, input), { status: 201 });
});
