'use client';

import { Alert } from '@/components/ui/alert';
import { TextField } from '@/components/ui/field';
import { api } from '@/lib/client/api';
import { useAction } from '@/lib/client/use-action';

export function PasswordForm() {
  const { run, pending, error, done } = useAction();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    if (await run(() => api('/api/profile/password', 'POST', body))) form.reset();
  }

  return (
    <form method="post" onSubmit={submit} className="card space-y-4 p-4" noValidate>
      <h2 className="font-semibold">Change password</h2>
      {error && <Alert tone="error">{error.message}</Alert>}
      {done && <Alert tone="success">Password changed.</Alert>}
      <TextField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        errors={error?.fields.currentPassword}
      />
      <TextField
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        errors={error?.fields.newPassword}
      />
      <button type="submit" className="btn btn-primary" disabled={pending}>
        Change password
      </button>
    </form>
  );
}
