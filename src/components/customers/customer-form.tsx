'use client';

import { useRouter } from 'next/navigation';
import { Alert } from '@/components/ui/alert';
import { TextField } from '@/components/ui/field';
import { api } from '@/lib/client/api';
import { useAction } from '@/lib/client/use-action';

export function CustomerForm() {
  const router = useRouter();
  const { run, pending, error, done } = useAction();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    if (await run(() => api('/api/customers', 'POST', body))) {
      form.reset();
      router.refresh();
    }
  }

  return (
    <form method="post" onSubmit={submit} className="card space-y-4 p-4" noValidate>
      <h2 className="font-semibold">Add customer</h2>
      {error && <Alert tone="error">{error.message}</Alert>}
      {done && <Alert tone="success">Customer added.</Alert>}
      <TextField label="Name" name="name" errors={error?.fields.name} />
      <TextField label="Email" name="email" type="email" errors={error?.fields.email} />
      <TextField label="City" name="city" errors={error?.fields.city} />
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        Add customer
      </button>
    </form>
  );
}
