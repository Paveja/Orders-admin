import Link from 'next/link';
import { withParams, type SearchParams } from '@/lib/query-string';

export function Pagination({
  page,
  totalPages,
  total,
  searchParams,
}: {
  page: number;
  totalPages: number;
  total: number;
  searchParams: SearchParams;
}) {
  const link = (target: number, label: string) =>
    target >= 1 && target <= totalPages ? (
      <Link className="btn btn-secondary" href={withParams(searchParams, { page: target })}>
        {label}
      </Link>
    ) : (
      <span className="btn btn-secondary opacity-50" aria-disabled="true">
        {label}
      </span>
    );

  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm">
      <p className="text-slate-600">
        Page {page} of {totalPages} · {total} records
      </p>
      <div className="flex gap-2">
        {link(page - 1, 'Previous')}
        {link(page + 1, 'Next')}
      </div>
    </nav>
  );
}
