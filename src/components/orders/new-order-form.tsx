'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Field } from '@/components/ui/field';
import { api } from '@/lib/client/api';
import { useAction } from '@/lib/client/use-action';
import { formatMoney } from '@/lib/money';

interface Props {
  customers: { id: number; name: string; email: string }[];
  products: { id: number; name: string; priceCents: number }[];
}

interface Line {
  key: number;
  productId: number;
  quantity: number;
}

export function NewOrderForm({ customers, products }: Props) {
  const router = useRouter();
  const { run, pending, error } = useAction();
  const [customerId, setCustomerId] = useState(0);
  const [lines, setLines] = useState<Line[]>([{ key: 0, productId: 0, quantity: 1 }]);

  const total = lines.reduce((sum, line) => {
    const product = products.find((candidate) => candidate.id === line.productId);
    return sum + (product?.priceCents ?? 0) * line.quantity;
  }, 0);

  const update = (key: number, change: Partial<Line>) =>
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, ...change } : line)),
    );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    let orderId = 0;
    const saved = await run(async () => {
      const order = await api<{ id: number }>('/api/orders', 'POST', {
        customerId,
        items: lines.map(({ productId, quantity }) => ({ productId, quantity })),
      });
      orderId = order.id;
    });
    if (saved) {
      router.push(`/orders/${orderId}`);
      router.refresh();
    }
  }

  return (
    <form method="post" onSubmit={submit} className="card max-w-2xl space-y-5 p-5" noValidate>
      {error && <Alert tone="error">{error.message}</Alert>}
      <Field label="Customer" name="customerId">
        <select
          id="customerId"
          className="input"
          value={customerId}
          onChange={(event) => setCustomerId(Number(event.target.value))}
        >
          <option value={0}>Choose a customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name} ({customer.email})
            </option>
          ))}
        </select>
      </Field>

      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-medium text-slate-700">Items</legend>
        {lines.map((line, index) => (
          <div key={line.key} className="flex gap-2">
            <select
              aria-label={`Product for item ${index + 1}`}
              className="input"
              value={line.productId}
              onChange={(event) => update(line.key, { productId: Number(event.target.value) })}
            >
              <option value={0}>Choose a product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({formatMoney(product.priceCents)})
                </option>
              ))}
            </select>
            <input
              aria-label={`Quantity for item ${index + 1}`}
              type="number"
              min={1}
              max={100}
              className="input w-24"
              value={line.quantity}
              onChange={(event) => update(line.key, { quantity: Number(event.target.value) })}
            />
            <button
              type="button"
              className="btn btn-secondary"
              disabled={lines.length === 1}
              onClick={() => setLines(lines.filter((other) => other.key !== line.key))}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            setLines([
              ...lines,
              { key: Math.max(...lines.map((line) => line.key)) + 1, productId: 0, quantity: 1 },
            ])
          }
        >
          Add item
        </button>
      </fieldset>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <p className="font-semibold">Total {formatMoney(total)}</p>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Creating…' : 'Create order'}
        </button>
      </div>
    </form>
  );
}
