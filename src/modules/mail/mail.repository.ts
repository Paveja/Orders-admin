import { count, desc } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { emails } from '@/db/schema';
import { offsetOf, toPage, type Pagination } from '@/lib/pagination';

export function listEmails(db: Db, pagination: Pagination) {
  const items = db
    .select()
    .from(emails)
    .orderBy(desc(emails.createdAt), desc(emails.id))
    .limit(pagination.pageSize)
    .offset(offsetOf(pagination))
    .all();
  const total = db.select({ value: count() }).from(emails).get()?.value ?? 0;
  return toPage(items, total, pagination);
}
