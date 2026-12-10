import type { Metadata } from 'next';
import Link from 'next/link';
import { OrderTable } from '@/components/orders/order-table';
import { SortLink } from '@/components/orders/sort-link';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { ORDER_STATUSES } from '@/db/schema';
import { getDb } from '@/db/client';
import { withParams, type SearchParams } from '@/lib/query-string';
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
  const exportParams = {
    search: query.search,
    status: query.status,
    sort: query.sort,
    direction: query.direction,
  };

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
      <form action="/orders" method="get" className="card mb-4 flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-56 flex-1">
          <label htmlFor="search" className="mb-1 block text-sm font-medium text-slate-700">
            Search orders
          </label>
          <input
            id="search"
            name="search"
            type="search"
            className="input"
            placeholder="Order number, customer or email"
            defaultValue={query.search}
          />
        </div>
        <div className="w-full sm:w-48">
          <label htmlFor="status" className="mb-1 block text-sm font-medium text-slate-700">
            Status
          </label>
          <select id="status" name="status" className="input" defaultValue={query.status ?? ''}>
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <input type="hidden" name="sort" value={query.sort} />
        <input type="hidden" name="direction" value={query.direction} />
        <input type="hidden" name="pageSize" value={query.pageSize} />
        <input type="hidden" name="page" value="1" />
        <button type="submit" className="btn btn-primary">
          Apply filters
        </button>
        <Link
          className="btn btn-secondary"
          href={`/api/orders/export${withParams(exportParams, { page: 1 })}`}
        >
          Download as CSV
        </Link>
      </form>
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
