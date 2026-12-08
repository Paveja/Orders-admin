import type { Metadata } from 'next';
import { DataTable } from '@/components/ui/data-table';
import { PageHeader } from '@/components/ui/page-header';
import { AccessToggle } from '@/components/users/access-toggle';
import { UserForm } from '@/components/users/user-form';
import { getDb } from '@/db/client';
import { formatDate } from '@/lib/dates';
import { listUsers } from '@/modules/users/users.service';
import { requireAdmin } from '@/server/page-auth';

export const metadata: Metadata = { title: 'Users' };

export default async function UsersPage() {
  const admin = await requireAdmin();
  const users = listUsers(getDb());

  return (
    <>
      <PageHeader title="Users" description="Staff who can sign in." />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_18rem]">
        <DataTable
          caption="Users"
          rows={users}
          columns={[
            {
              key: 'name',
              header: 'Name',
              cell: (user) => (
                <>
                  <span className="font-medium">{user.name}</span>
                  <span className="block text-slate-600">{user.email}</span>
                </>
              ),
            },
            {
              key: 'role',
              header: 'Role',
              cell: (user) => <span className="capitalize">{user.role}</span>,
            },
            {
              key: 'status',
              header: 'Status',
              cell: (user) => (user.isActive ? 'Active' : 'Inactive'),
            },
            { key: 'created', header: 'Added', cell: (user) => formatDate(user.createdAt) },
            {
              key: 'access',
              header: <span className="sr-only">Access</span>,
              align: 'right',
              cell: (user) =>
                user.id === admin.id ? (
                  <span className="text-slate-500">You</span>
                ) : (
                  <AccessToggle userId={user.id} isActive={user.isActive} />
                ),
            },
          ]}
        />
        <UserForm />
      </div>
    </>
  );
}
