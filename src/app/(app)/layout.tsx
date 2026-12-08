import { LogoutButton } from '@/components/layout/logout-button';
import { navItemsFor } from '@/components/layout/nav-items';
import { NavLinks } from '@/components/layout/nav-links';
import { requireUser } from '@/server/page-auth';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white p-4 md:w-56 md:shrink-0 md:border-r md:border-b-0">
        <p className="mb-4 px-3 text-lg font-semibold">Orders Admin</p>
        <nav aria-label="Main">
          <NavLinks items={navItemsFor(user.role)} />
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-end gap-3 border-b border-slate-200 bg-white px-6 py-3">
          <p className="text-sm text-slate-600">
            {user.name} · <span className="capitalize">{user.role}</span>
          </p>
          <LogoutButton />
        </div>
        <main className="mx-auto max-w-6xl p-6">{children}</main>
      </div>
    </div>
  );
}
