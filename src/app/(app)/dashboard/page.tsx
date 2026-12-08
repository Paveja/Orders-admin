import type { Metadata } from 'next';
import Link from 'next/link';
import { OrderTable } from '@/components/orders/order-table';
import { PageHeader } from '@/components/ui/page-header';
import { getDb } from '@/db/client';
import { getDashboard } from '@/modules/dashboard/dashboard.service';
import { requireUser } from '@/server/page-auth';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  await requireUser();
  const data = getDashboard(getDb());
  const cards = [
    { label: 'All orders', value: data.totalOrders },
    { label: 'Awaiting payment', value: data.byStatus.pending },
    { label: 'Ready to ship', value: data.byStatus.paid },
    { label: 'Customers', value: data.totalCustomers },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="What needs attention today." />
      <dl className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-4">
            <dt className="text-sm text-slate-600">{card.label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{card.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recent orders</h2>
        <Link href="/orders" className="link text-sm">
          View all
        </Link>
      </div>
      <OrderTable orders={data.recentOrders} />
    </>
  );
}
