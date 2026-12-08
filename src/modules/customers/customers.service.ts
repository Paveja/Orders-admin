import { asc, count, desc, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { customers, orders } from '@/db/schema';
import { ConflictError, NotFoundError } from '@/lib/errors';
import { offsetOf, toPage, type Pagination } from '@/lib/pagination';
import type { CreateCustomerInput } from './customers.schema';

export function listCustomers(db: Db, pagination: Pagination) {
  const items = db
    .select({
      id: customers.id,
      name: customers.name,
      email: customers.email,
      city: customers.city,
      createdAt: customers.createdAt,
      orderCount: count(orders.id),
    })
    .from(customers)
    .leftJoin(orders, eq(orders.customerId, customers.id))
    .groupBy(customers.id)
    .orderBy(asc(customers.name), asc(customers.id))
    .limit(pagination.pageSize)
    .offset(offsetOf(pagination))
    .all();
  const total = db.select({ value: count() }).from(customers).get()?.value ?? 0;
  return toPage(items, total, pagination);
}

/** Every customer, for pickers. */
export function listCustomerOptions(db: Db) {
  return db
    .select({ id: customers.id, name: customers.name, email: customers.email })
    .from(customers)
    .orderBy(asc(customers.name), asc(customers.id))
    .all();
}

export function getCustomer(db: Db, id: number) {
  const customer = db.select().from(customers).where(eq(customers.id, id)).get();
  if (!customer) throw new NotFoundError('Customer');
  const recentOrders = db
    .select()
    .from(orders)
    .where(eq(orders.customerId, id))
    .orderBy(desc(orders.placedAt), desc(orders.id))
    .limit(20)
    .all();
  return { ...customer, recentOrders };
}

export function createCustomer(db: Db, input: CreateCustomerInput) {
  const existing = db.select().from(customers).where(eq(customers.email, input.email)).get();
  if (existing) throw new ConflictError('A customer with this email already exists.');
  return db
    .insert(customers)
    .values({ ...input, createdAt: new Date() })
    .returning()
    .get();
}
