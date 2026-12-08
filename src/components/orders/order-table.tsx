import Link from 'next/link';
import { DataTable, type Column } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatDate } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import type { OrderSummary } from '@/modules/orders/orders.repository';

export function OrderTable({
  orders,
  dateHeader = 'Placed',
  totalHeader = 'Total',
}: {
  orders: OrderSummary[];
  dateHeader?: React.ReactNode;
  totalHeader?: React.ReactNode;
}) {
  const columns: Column<OrderSummary>[] = [
    {
      key: 'number',
      header: 'Order',
      cell: (order) => (
        <Link className="link" href={`/orders/${order.id}`}>
          {order.orderNumber}
        </Link>
      ),
    },
    { key: 'customer', header: 'Customer', cell: (order) => order.customerName },
    { key: 'status', header: 'Status', cell: (order) => <StatusBadge status={order.status} /> },
    { key: 'placed', header: dateHeader, cell: (order) => formatDate(order.placedAt) },
    {
      key: 'total',
      header: totalHeader,
      align: 'right',
      cell: (order) => formatMoney(order.totalCents),
    },
  ];
  return <DataTable caption="Orders" columns={columns} rows={orders} emptyMessage="No orders." />;
}
