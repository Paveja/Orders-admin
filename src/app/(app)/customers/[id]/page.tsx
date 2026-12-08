import type { Metadata } from 'next';
import { OrderTable } from '@/components/orders/order-table';
import { PageHeader } from '@/components/ui/page-header';
import { getDb } from '@/db/client';
import { getCustomer } from '@/modules/customers/customers.service';
import { loadOrNotFound, requireUser } from '@/server/page-auth';

export const metadata: Metadata = { title: 'Customer' };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const customer = loadOrNotFound(id, (customerId) => getCustomer(getDb(), customerId));
  const orders = customer.recentOrders.map((order) => ({
    ...order,
    customerName: customer.name,
    customerEmail: customer.email,
  }));

  return (
    <>
      <PageHeader title={customer.name} description={`${customer.email} · ${customer.city}`} />
      <h2 className="mb-3 text-lg font-semibold">Recent orders</h2>
      <OrderTable orders={orders} />
    </>
  );
}
