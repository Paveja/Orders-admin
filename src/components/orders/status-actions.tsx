'use client';

import { useRouter } from 'next/navigation';
import { Alert } from '@/components/ui/alert';
import type { OrderStatus } from '@/db/schema';
import { api } from '@/lib/client/api';
import { useAction } from '@/lib/client/use-action';

export function StatusActions({ orderId, options }: { orderId: number; options: OrderStatus[] }) {
  const router = useRouter();
  const { run, pending, error } = useAction();

  async function change(status: OrderStatus) {
    if (await run(() => api(`/api/orders/${orderId}/status`, 'PATCH', { status }))) {
      router.refresh();
    }
  }

  if (options.length === 0) {
    return <p className="text-sm text-slate-600">This order is closed.</p>;
  }

  return (
    <div className="space-y-3">
      {error && <Alert tone="error">{error.message}</Alert>}
      <div className="flex flex-wrap gap-2">
        {options.map((status) => (
          <button
            key={status}
            type="button"
            className="btn btn-secondary"
            disabled={pending}
            onClick={() => change(status)}
          >
            Mark as {status}
          </button>
        ))}
      </div>
    </div>
  );
}
