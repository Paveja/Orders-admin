import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Db } from '@/db/client';
import { ConflictError, NotFoundError, ValidationError } from '@/lib/errors';
import { canTransition } from '@/modules/orders/order-status';
import { listOrdersSchema } from '@/modules/orders/orders.schema';
import {
  createOrder,
  getOrder,
  listOrders,
  updateOrderStatus,
} from '@/modules/orders/orders.service';
import { listProducts } from '@/modules/products/products.repository';
import { createTestDb } from '../helpers/db';

let db: Db;
beforeEach(() => {
  db = createTestDb();
});

const query = (input: Record<string, unknown> = {}) => listOrdersSchema.parse(input);

describe('listOrders', () => {
  it('returns the newest orders first, one page at a time', () => {
    const page = listOrders(db, query({ pageSize: 10 }));
    expect(page).toMatchObject({ total: 30, totalPages: 3, page: 1 });
    expect(page.items).toHaveLength(10);
    const times = page.items.map((order) => order.placedAt.getTime());
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it('sorts by total', () => {
    const totals = listOrders(db, query({ sort: 'total', direction: 'asc' })).items.map(
      (order) => order.totalCents,
    );
    expect(totals).toEqual([...totals].sort((a, b) => a - b));
  });

  it('filters by status before pagination and counts only matching orders', () => {
    const allPaid = listOrders(db, query({ status: 'paid', pageSize: 100 }));
    const firstPaid = listOrders(db, query({ status: 'paid', pageSize: 1 }));

    expect(firstPaid.items).toHaveLength(1);
    expect(firstPaid.total).toBe(allPaid.items.length);
    expect(allPaid.items.every((order) => order.status === 'paid')).toBe(true);
  });

  it('treats an empty status as no filter', () => {
    const order = listOrders(db, query({ pageSize: 100 })).items[0]!;
    const result = listOrders(db, query({ search: order.orderNumber, status: '' }));

    expect(result.items.map((item) => item.id)).toContain(order.id);
  });

  it('searches order numbers and customer details without case sensitivity', () => {
    const order = listOrders(db, query({ pageSize: 100 })).items[0]!;
    const terms = [
      order.orderNumber.slice(-6).toLowerCase(),
      order.customerName.split(' ')[0]!.toUpperCase(),
      order.customerEmail.toUpperCase(),
    ];

    for (const search of terms) {
      const result = listOrders(db, query({ search, pageSize: 100 }));
      expect(result.items.some((item) => item.id === order.id)).toBe(true);
    }
  });
});

describe('createOrder', () => {
  it('prices the order from the catalogue and records history', () => {
    const [product] = listProducts(db);
    const order = createOrder(
      db,
      { customerId: 1, items: [{ productId: product!.id, quantity: 3 }] },
      1,
    );
    expect(order).toMatchObject({ orderNumber: 'ORD-000031', status: 'pending' });
    expect(order.totalCents).toBe(product!.priceCents * 3);
    expect(order.history).toHaveLength(1);
  });

  it('writes nothing when a product is unknown', () => {
    expect(() =>
      createOrder(db, { customerId: 1, items: [{ productId: 999, quantity: 1 }] }, 1),
    ).toThrow(ValidationError);
    expect(listOrders(db, query()).total).toBe(30);
  });
});

describe('updateOrderStatus', () => {
  it('moves an order forward and emails the customer', () => {
    const [product] = listProducts(db);
    const order = createOrder(
      db,
      { customerId: 1, items: [{ productId: product!.id, quantity: 1 }] },
      1,
    );
    const send = vi.fn();
    const updated = updateOrderStatus(db, order.id, 'paid', 1, { send });
    expect(updated.status).toBe('paid');
    expect(updated.history.map((event) => event.toStatus)).toEqual(['pending', 'paid']);
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: order.customerEmail }));
  });

  it('rejects a transition that is not allowed', () => {
    const [product] = listProducts(db);
    const order = createOrder(
      db,
      { customerId: 1, items: [{ productId: product!.id, quantity: 1 }] },
      1,
    );
    expect(() => updateOrderStatus(db, order.id, 'delivered', 1)).toThrow(ConflictError);
    expect(getOrder(db, order.id).status).toBe('pending');
  });

  it('fails for a missing order', () => {
    expect(() => updateOrderStatus(db, 9999, 'paid', 1)).toThrow(NotFoundError);
  });

  it('treats cancelled and refunded as final', () => {
    expect(canTransition('cancelled', 'paid')).toBe(false);
    expect(canTransition('refunded', 'paid')).toBe(false);
  });
});
