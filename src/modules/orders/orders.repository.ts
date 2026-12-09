import { and, asc, count, desc, eq, like, or } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { customers, orderItems, orders, orderStatusEvents, users } from '@/db/schema';
import { offsetOf } from '@/lib/pagination';
import type { ListOrdersInput } from './orders.schema';

const summaryColumns = {
  id: orders.id,
  orderNumber: orders.orderNumber,
  status: orders.status,
  totalCents: orders.totalCents,
  placedAt: orders.placedAt,
  customerId: customers.id,
  customerName: customers.name,
  customerEmail: customers.email,
};

const SORT_COLUMNS = { placedAt: orders.placedAt, total: orders.totalCents } as const;

export function findOrderPage(db: Db, input: ListOrdersInput) {
  const order = input.direction === 'asc' ? asc : desc;
  const where = and(
    input.status ? eq(orders.status, input.status) : undefined,
    input.search
      ? or(
          like(orders.orderNumber, `%${input.search}%`),
          like(customers.name, `%${input.search}%`),
          like(customers.email, `%${input.search}%`),
        )
      : undefined,
  );
  const items = db
    .select(summaryColumns)
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(where)
    .orderBy(order(SORT_COLUMNS[input.sort]), order(orders.id))
    .limit(input.pageSize)
    .offset(offsetOf(input))
    .all();
  const total =
    db
      .select({ value: count() })
      .from(orders)
      .innerJoin(customers, eq(customers.id, orders.customerId))
      .where(where)
      .get()?.value ?? 0;
  return { items, total };
}

export function findOrderById(db: Db, id: number) {
  return db
    .select(summaryColumns)
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(eq(orders.id, id))
    .get();
}

export function findOrderItems(db: Db, orderId: number) {
  return db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .orderBy(asc(orderItems.id))
    .all();
}

export function findOrderHistory(db: Db, orderId: number) {
  return db
    .select({
      id: orderStatusEvents.id,
      fromStatus: orderStatusEvents.fromStatus,
      toStatus: orderStatusEvents.toStatus,
      createdAt: orderStatusEvents.createdAt,
      changedBy: users.name,
    })
    .from(orderStatusEvents)
    .leftJoin(users, eq(users.id, orderStatusEvents.changedByUserId))
    .where(eq(orderStatusEvents.orderId, orderId))
    .orderBy(asc(orderStatusEvents.createdAt), asc(orderStatusEvents.id))
    .all();
}

export type OrderSummary = ReturnType<typeof findOrderPage>['items'][number];
