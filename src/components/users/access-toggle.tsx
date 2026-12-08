'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/lib/client/api';
import { useAction } from '@/lib/client/use-action';

export function AccessToggle({ userId, isActive }: { userId: number; isActive: boolean }) {
  const router = useRouter();
  const { run, pending, error } = useAction();

  async function toggle() {
    if (await run(() => api(`/api/users/${userId}`, 'PATCH', { isActive: !isActive }))) {
      router.refresh();
    }
  }

  return (
    <>
      <button type="button" className="btn btn-secondary" disabled={pending} onClick={toggle}>
        {isActive ? 'Deactivate' : 'Reactivate'}
      </button>
      {error && <span className="ml-2 text-xs text-red-700">{error.message}</span>}
    </>
  );
}
