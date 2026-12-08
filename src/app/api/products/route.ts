import { NextResponse } from 'next/server';
import { listProducts } from '@/modules/products/products.repository';
import { userRoute } from '@/server/http';

export const GET = userRoute(({ db }) => NextResponse.json({ items: listProducts(db) }));
