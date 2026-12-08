export type SearchParams = Record<string, string | string[] | undefined>;

/** Builds a query string from the current one, replacing the given keys. */
export function withParams(current: SearchParams, changes: Record<string, string | number>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...current, ...changes })) {
    for (const item of [value].flat()) {
      if (item !== undefined && item !== '') params.append(key, String(item));
    }
  }
  return `?${params.toString()}`;
}
