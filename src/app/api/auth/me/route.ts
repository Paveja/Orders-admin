import { NextResponse } from 'next/server';
import { userRoute } from '@/server/http';

export const GET = userRoute(({ user }) => NextResponse.json({ user }));
