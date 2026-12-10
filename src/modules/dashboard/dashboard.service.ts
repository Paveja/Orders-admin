import { count } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { customers, ORDER_STATUSES, orders, type OrderStatus } from '@/db/schema';
import { findOrderPage } from '@/modules/orders/orders.repository';

export function getDashboard(db: Db) {
  const grouped = db
    .select({ status: orders.status, value: count() })
    .from(orders)
    .groupBy(orders.status)
    .all();
  const byStatus = Object.fromEntries(
    ORDER_STATUSES.map((status) => [
      status,
      grouped.find((row) => row.status === status)?.value ?? 0,
    ]),
  ) as Record<OrderStatus, number>;

  return {
    totalOrders: grouped.reduce((sum, row) => sum + row.value, 0),
    totalCustomers: db.select({ value: count() }).from(customers).get()?.value ?? 0,
    byStatus,
    recentOrders: findOrderPage(db, {
      page: 1,
      pageSize: 8,
      search: '',
      sort: 'placedAt',
      direction: 'desc',
    }).items,
  };
}
