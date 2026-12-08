import type { Metadata } from 'next';
import Link from 'next/link';
import { OrderTable } from '@/components/orders/order-table';
import { SortLink } from '@/components/orders/sort-link';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { getDb } from '@/db/client';
import type { SearchParams } from '@/lib/query-string';
import { listOrdersSchema } from '@/modules/orders/orders.schema';
import { listOrders } from '@/modules/orders/orders.service';
import { requireUser } from '@/server/page-auth';

export const metadata: Metadata = { title: 'Orders' };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireUser();
  const params = await searchParams;
  // A hand-edited URL falls back to the default view instead of failing.
  const parsed = listOrdersSchema.safeParse(params);
  const query = parsed.success ? parsed.data : listOrdersSchema.parse({});
  const page = listOrders(getDb(), query);

  return (
    <>
      <PageHeader
        title="Orders"
        actions={
          <Link href="/orders/new" className="btn btn-primary">
            New order
          </Link>
        }
      />
      <OrderTable
        orders={page.items}
        dateHeader={
          <SortLink field="placedAt" label="Placed" query={query} searchParams={params} />
        }
        totalHeader={<SortLink field="total" label="Total" query={query} searchParams={params} />}
      />
      <Pagination {...page} searchParams={params} />
    </>
  );
}
