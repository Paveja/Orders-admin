import { and, asc, count, desc, eq, or, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { customers, orderItems, orders, orderStatusEvents, users } from '@/db/schema';
import { offsetOf } from '@/lib/pagination';
import type { ExportOrdersInput, ListOrdersInput } from './orders.schema';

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

type OrderListInput = Pick<ExportOrdersInput, 'search' | 'status' | 'sort' | 'direction'>;

function orderFilters(input: OrderListInput) {
  return and(
    input.status ? eq(orders.status, input.status) : undefined,
    input.search
      ? or(
          sql`instr(lower(${orders.orderNumber}), lower(${input.search})) > 0`,
          sql`instr(lower(${customers.name}), lower(${input.search})) > 0`,
          sql`instr(lower(${customers.email}), lower(${input.search})) > 0`,
        )
      : undefined,
  );
}

function orderListQuery(db: Db, input: OrderListInput) {
  const order = input.direction === 'asc' ? asc : desc;
  return db
    .select(summaryColumns)
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(orderFilters(input))
    .orderBy(order(SORT_COLUMNS[input.sort]), order(orders.id));
}

function orderCountQuery(db: Db, input: OrderListInput) {
  return db
    .select({ value: count() })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(orderFilters(input));
}

export function findOrderPage(db: Db, input: ListOrdersInput) {
  const items = orderListQuery(db, input)
    .limit(input.pageSize)
    .offset(offsetOf(input))
    .all();
  const total = orderCountQuery(db, input).get()?.value ?? 0;
  return { items, total };
}

export function findAllOrders(db: Db, input: ExportOrdersInput) {
  return orderListQuery(db, input).all();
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
