import type { Metadata } from 'next';
import Link from 'next/link';
import { CustomerForm } from '@/components/customers/customer-form';
import { DataTable } from '@/components/ui/data-table';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { getDb } from '@/db/client';
import { paginationSchema } from '@/lib/pagination';
import type { SearchParams } from '@/lib/query-string';
import { listCustomers } from '@/modules/customers/customers.service';
import { requireUser } from '@/server/page-auth';

export const metadata: Metadata = { title: 'Customers' };

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireUser();
  const params = await searchParams;
  const parsed = paginationSchema.safeParse(params);
  const page = listCustomers(getDb(), parsed.success ? parsed.data : paginationSchema.parse({}));

  return (
    <>
      <PageHeader title="Customers" />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_18rem]">
        <div>
          <DataTable
            caption="Customers"
            rows={page.items}
            columns={[
              {
                key: 'name',
                header: 'Name',
                cell: (customer) => (
                  <Link className="link" href={`/customers/${customer.id}`}>
                    {customer.name}
                  </Link>
                ),
              },
              { key: 'email', header: 'Email', cell: (customer) => customer.email },
              { key: 'city', header: 'City', cell: (customer) => customer.city },
              {
                key: 'orders',
                header: 'Orders',
                align: 'right',
                cell: (customer) => customer.orderCount,
              },
            ]}
          />
          <Pagination {...page} searchParams={params} />
        </div>
        <CustomerForm />
      </div>
    </>
  );
}
