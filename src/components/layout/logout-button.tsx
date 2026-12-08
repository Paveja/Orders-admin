'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/lib/client/api';
import { useAction } from '@/lib/client/use-action';

export function LogoutButton() {
  const router = useRouter();
  const { run, pending } = useAction();

  async function signOut() {
    await run(() => api('/api/auth/logout', 'POST'));
    router.replace('/login');
    router.refresh();
  }

  return (
    <button type="button" className="btn btn-secondary" onClick={signOut} disabled={pending}>
      Sign out
    </button>
  );
}
