'use client';

import { useRouter } from 'next/navigation';
import { Alert } from '@/components/ui/alert';
import { TextField } from '@/components/ui/field';
import { api } from '@/lib/client/api';
import { useAction } from '@/lib/client/use-action';

export function ProfileForm({ name }: { name: string }) {
  const router = useRouter();
  const { run, pending, error, done } = useAction();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (await run(() => api('/api/profile', 'PATCH', body))) router.refresh();
  }

  return (
    <form method="post" onSubmit={submit} className="card space-y-4 p-4" noValidate>
      <h2 className="font-semibold">Your details</h2>
      {error && <Alert tone="error">{error.message}</Alert>}
      {done && <Alert tone="success">Profile saved.</Alert>}
      <TextField label="Name" name="name" defaultValue={name} errors={error?.fields.name} />
      <button type="submit" className="btn btn-primary" disabled={pending}>
        Save
      </button>
    </form>
  );
}
