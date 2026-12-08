import type { Metadata } from 'next';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { getDb } from '@/db/client';
import { formatDateTime } from '@/lib/dates';
import { paginationSchema } from '@/lib/pagination';
import type { SearchParams } from '@/lib/query-string';
import { listEmails } from '@/modules/mail/mail.repository';
import { requireAdmin } from '@/server/page-auth';

export const metadata: Metadata = { title: 'Email log' };

export default async function EmailsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const parsed = paginationSchema.safeParse(params);
  const page = listEmails(getDb(), parsed.success ? parsed.data : paginationSchema.parse({}));

  return (
    <>
      <PageHeader title="Email log" description="Messages the system has sent." />
      {page.items.length === 0 ? (
        <p className="card p-8 text-center text-sm text-slate-500">No emails yet.</p>
      ) : (
        <ul className="space-y-3">
          {page.items.map((email) => (
            <li key={email.id} className="card p-4">
              <p className="font-medium">{email.subject}</p>
              <p className="text-sm text-slate-600">
                To {email.toAddress} · {formatDateTime(email.createdAt)}
              </p>
              <p className="mt-2 text-sm break-words whitespace-pre-wrap">{email.body}</p>
            </li>
          ))}
        </ul>
      )}
      <Pagination {...page} searchParams={params} />
    </>
  );
}
