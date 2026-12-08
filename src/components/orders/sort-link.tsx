import Link from 'next/link';
import { withParams, type SearchParams } from '@/lib/query-string';
import type { ListOrdersInput } from '@/modules/orders/orders.schema';

export function SortLink({
  field,
  label,
  query,
  searchParams,
}: {
  field: ListOrdersInput['sort'];
  label: string;
  query: ListOrdersInput;
  searchParams: SearchParams;
}) {
  const active = query.sort === field;
  const direction = active && query.direction === 'desc' ? 'asc' : 'desc';
  return (
    <Link
      className="uppercase hover:text-slate-900"
      href={withParams(searchParams, { sort: field, direction, page: 1 })}
    >
      {label}
      {active && <span aria-hidden="true">{query.direction === 'desc' ? ' ↓' : ' ↑'}</span>}
    </Link>
  );
}
