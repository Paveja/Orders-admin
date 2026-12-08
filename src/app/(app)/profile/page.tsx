import type { Metadata } from 'next';
import { PasswordForm } from '@/components/profile/password-form';
import { ProfileForm } from '@/components/profile/profile-form';
import { PageHeader } from '@/components/ui/page-header';
import { getDb } from '@/db/client';
import { formatDate } from '@/lib/dates';
import { getUser } from '@/modules/users/users.service';
import { requireUser } from '@/server/page-auth';

export const metadata: Metadata = { title: 'Profile' };

export default async function ProfilePage() {
  const session = await requireUser();
  const user = getUser(getDb(), session.id);
  const details = [
    { label: 'Email', value: user.email },
    { label: 'Role', value: user.role === 'admin' ? 'Admin' : 'Staff' },
    { label: 'Member since', value: formatDate(user.createdAt) },
  ];

  return (
    <>
      <PageHeader title="Profile" />
      <dl className="card mb-6 grid gap-4 p-4 sm:grid-cols-3">
        {details.map((detail) => (
          <div key={detail.label}>
            <dt className="text-sm text-slate-600">{detail.label}</dt>
            <dd className="mt-1 font-medium">{detail.value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ProfileForm name={user.name} />
        <PasswordForm />
      </div>
    </>
  );
}
