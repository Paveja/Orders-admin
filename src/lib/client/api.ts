export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: Record<string, string[] | undefined> = {},
  ) {
    super(message);
  }
}

export async function api<T>(
  path: string,
  method: 'POST' | 'PATCH',
  body: unknown = {},
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error?.message ?? 'Something went wrong. Please try again.',
      data?.error?.details,
    );
  }
  return data as T;
}
