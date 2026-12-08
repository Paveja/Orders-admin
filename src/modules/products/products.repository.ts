import { asc } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { products } from '@/db/schema';

export function listProducts(db: Db) {
  return db.select().from(products).orderBy(asc(products.name)).all();
}
