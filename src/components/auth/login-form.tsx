'use client';

import { useRouter } from 'next/navigation';
import { Alert } from '@/components/ui/alert';
import { TextField } from '@/components/ui/field';
import { api } from '@/lib/client/api';
import { useAction } from '@/lib/client/use-action';

export function LoginForm() {
  const router = useRouter();
  const { run, pending, error } = useAction();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (await run(() => api('/api/auth/login', 'POST', body))) {
      router.replace('/dashboard');
      router.refresh();
    }
  }

  return (
    // method="post" keeps credentials out of the URL if the page is not yet interactive.
    <form method="post" onSubmit={submit} className="space-y-4" noValidate>
      {error && <Alert tone="error">{error.message}</Alert>}
      <TextField label="Email" name="email" type="email" autoComplete="username" required />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
