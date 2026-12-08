const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Money is stored and passed around as integer cents. */
export function formatMoney(cents: number): string {
  return formatter.format(cents / 100);
}
