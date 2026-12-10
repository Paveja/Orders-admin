import { formatDate } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import type { OrderSummary } from './orders.repository';

function csvCell(value: string | number) {
  const text = String(value);
  const safe = /^[\u0000-\u0020]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function ordersToCsv(orders: OrderSummary[]) {
  const rows = [
    ['Order number', 'Customer name', 'Customer email', 'Status', 'Placed', 'Total (USD)'],
    ...orders.map((order) => [
      order.orderNumber,
      order.customerName,
      order.customerEmail,
      order.status,
      formatDate(order.placedAt),
      formatMoney(order.totalCents),
    ]),
  ];

  return `${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;
}
