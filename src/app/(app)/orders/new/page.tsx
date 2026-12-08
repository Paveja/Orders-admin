import type { Metadata } from 'next';
import { NewOrderForm } from '@/components/orders/new-order-form';
import { PageHeader } from '@/components/ui/page-header';
import { getDb } from '@/db/client';
import { listCustomerOptions } from '@/modules/customers/customers.service';
import { listProducts } from '@/modules/products/products.repository';
import { requireUser } from '@/server/page-auth';

export const metadata: Metadata = { title: 'New order' };

export default async function NewOrderPage() {
  await requireUser();
  const db = getDb();
  return (
    <>
      <PageHeader title="New order" />
      <NewOrderForm customers={listCustomerOptions(db)} products={listProducts(db)} />
    </>
  );
}
