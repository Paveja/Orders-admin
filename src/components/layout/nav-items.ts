import type { UserRole } from '@/db/schema';

export interface NavItem {
  href: string;
  label: string;
  adminOnly?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/orders', label: 'Orders' },
  { href: '/customers', label: 'Customers' },
  { href: '/users', label: 'Users', adminOnly: true },
  { href: '/emails', label: 'Email log', adminOnly: true },
  { href: '/profile', label: 'Profile' },
];

export const navItemsFor = (role: UserRole) =>
  NAV_ITEMS.filter((item) => !item.adminOnly || role === 'admin');
