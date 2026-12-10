import { describe, expect, it } from 'vitest';
import { ordersToCsv } from '@/modules/orders/orders.csv';
import type { OrderSummary } from '@/modules/orders/orders.repository';

const order: OrderSummary = {
  id: 1,
  orderNumber: 'ORD-000001',
  status: 'paid',
  totalCents: 123456,
  placedAt: new Date('2026-06-15T12:00:00Z'),
  customerId: 1,
  customerName: '=SUM(1,1)',
  customerEmail: 'a"b@example.com',
};

describe('ordersToCsv', () => {
  it('quotes fields and neutralizes spreadsheet formulas', () => {
    const csv = ordersToCsv([order]);

    expect(csv).toContain('"Order number","Customer name"');
    expect(csv).toContain('"\'=SUM(1,1)"');
    expect(csv).toContain('"a""b@example.com"');
    expect(csv).toContain('"$1,234.56"');
  });
});
