import { sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { publicRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const GET = publicRoute(({ db }) => {
  db.run(sql`select 1`);
  return NextResponse.json({ status: 'ok' });
});
