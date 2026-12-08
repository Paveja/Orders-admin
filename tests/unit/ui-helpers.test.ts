import { describe, expect, it } from 'vitest';
import { navItemsFor } from '@/components/layout/nav-items';
import { formatMoney } from '@/lib/money';
import { withParams } from '@/lib/query-string';

describe('page helpers', () => {
  it('keeps existing query parameters when paging', () => {
    expect(withParams({ sort: 'total', page: '1' }, { page: 2 })).toBe('?sort=total&page=2');
  });

  it('formats cents as currency', () => {
    expect(formatMoney(123456)).toBe('$1,234.56');
  });

  it('hides admin pages from staff', () => {
    expect(navItemsFor('staff').map((item) => item.href)).not.toContain('/users');
    expect(navItemsFor('admin').map((item) => item.href)).toContain('/users');
  });
});
