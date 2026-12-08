import type { Metadata } from 'next';
import Link from 'next/link';
import { StatusActions } from '@/components/orders/status-actions';
import { DataTable } from '@/components/ui/data-table';
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { getDb } from '@/db/client';
import { formatDateTime } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { nextStatuses } from '@/modules/orders/order-status';
import { getOrder } from '@/modules/orders/orders.service';
import { loadOrNotFound, requireUser } from '@/server/page-auth';

export const metadata: Metadata = { title: 'Order' };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const order = loadOrNotFound(id, (orderId) => getOrder(getDb(), orderId));

  return (
    <>
      <PageHeader
        title={order.orderNumber}
        description={`Placed ${formatDateTime(order.placedAt)}`}
        actions={<StatusBadge status={order.status} />}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <DataTable
            caption="Order items"
            rows={order.items}
            columns={[
              { key: 'product', header: 'Product', cell: (item) => item.productName },
              { key: 'quantity', header: 'Qty', align: 'right', cell: (item) => item.quantity },
              {
                key: 'price',
                header: 'Unit price',
                align: 'right',
                cell: (item) => formatMoney(item.unitPriceCents),
              },
              {
                key: 'subtotal',
                header: 'Subtotal',
                align: 'right',
                cell: (item) => formatMoney(item.unitPriceCents * item.quantity),
              },
            ]}
          />
          <p className="text-right text-lg font-semibold">Total {formatMoney(order.totalCents)}</p>
        </div>
        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="mb-2 font-semibold">Customer</h2>
            <Link className="link text-sm" href={`/customers/${order.customerId}`}>
              {order.customerName}
            </Link>
            <p className="text-sm text-slate-600">{order.customerEmail}</p>
          </section>
          <section className="card p-4">
            <h2 className="mb-3 font-semibold">Update status</h2>
            <StatusActions orderId={order.id} options={[...nextStatuses(order.status)]} />
          </section>
          <section className="card p-4">
            <h2 className="mb-3 font-semibold">History</h2>
            <ol className="space-y-2 text-sm">
              {order.history.map((event) => (
                <li key={event.id}>
                  <span className="font-medium capitalize">{event.toStatus}</span>
                  <span className="block text-slate-600">
                    {formatDateTime(event.createdAt)}
                    {event.changedBy ? ` · ${event.changedBy}` : ''}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
