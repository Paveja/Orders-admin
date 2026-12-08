import { createDb } from '@/db/client';
import { seed } from '@/db/seed';

export const NOW = new Date('2026-06-15T12:00:00Z');

export function createTestDb(options: { orderCount?: number } = {}) {
  const db = createDb(':memory:');
  seed(db, { now: NOW, customerCount: 8, orderCount: options.orderCount ?? 30 });
  return db;
}
