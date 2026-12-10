import { beforeEach, describe, expect, it } from 'vitest';
import { GET as listCustomers, POST as createCustomer } from '@/app/api/customers/route';
import { PATCH as setStatus } from '@/app/api/orders/[id]/status/route';
import { GET as exportOrdersCsv } from '@/app/api/orders/export/route';
import { GET as listOrders, POST as createOrder } from '@/app/api/orders/route';
import { PATCH as updateUser } from '@/app/api/users/[id]/route';
import { GET as listUsers, POST as createUser } from '@/app/api/users/route';
import { setDbForTests, type Db } from '@/db/client';
import { listEmails } from '@/modules/mail/mail.repository';
import { createTestDb } from '../helpers/db';
import { context, noParams, request, signIn } from '../helpers/http';

let db: Db;
beforeEach(() => {
  db = createTestDb();
  setDbForTests(db);
});

describe('orders API', () => {
  it('requires a session', async () => {
    const response = await listOrders(request('/api/orders'), noParams());
    expect(response.status).toBe(401);
  });

  it('creates an order and moves it to paid', async () => {
    const cookie = await signIn('staff@example.com');
    const created = await createOrder(
      request('/api/orders', {
        method: 'POST',
        cookie,
        body: { customerId: 1, items: [{ productId: 1, quantity: 2 }] },
      }),
      noParams(),
    );
    expect(created.status).toBe(201);
    const order = await created.json();

    const updated = await setStatus(
      request(`/api/orders/${order.id}/status`, {
        method: 'PATCH',
        cookie,
        body: { status: 'paid' },
      }),
      context({ id: String(order.id) }),
    );
    expect(updated.status).toBe(200);
    expect(listEmails(db, { page: 1, pageSize: 5 }).total).toBe(1);
  });

  it('exports every order matching the filters, regardless of page size', async () => {
    const cookie = await signIn();
    const response = await exportOrdersCsv(
      request('/api/orders/export?status=paid&page=2&pageSize=1', { cookie }),
      noParams(),
    );
    const matchingOrders = await listOrders(
      request('/api/orders?status=paid&pageSize=100', { cookie }),
      noParams(),
    );
    const matchingPage = await matchingOrders.json();
    const csv = await response.text();
    const rows = csv.trim().split('\r\n');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/csv');
    expect(response.headers.get('content-disposition')).toContain('orders.csv');
    expect(rows).toHaveLength(matchingPage.total + 1);
    expect(rows.slice(1).every((row) => row.includes(',"paid",'))).toBe(true);
  });

  it('requires a session to download order CSV', async () => {
    const response = await exportOrdersCsv(request('/api/orders/export'), noParams());
    expect(response.status).toBe(401);
  });

  it('validates input', async () => {
    const cookie = await signIn();
    const badPage = await listOrders(request('/api/orders?page=0', { cookie }), noParams());
    expect(badPage.status).toBe(400);
    const noItems = await createOrder(
      request('/api/orders', { method: 'POST', cookie, body: { customerId: 1, items: [] } }),
      noParams(),
    );
    expect(noItems.status).toBe(400);
  });
});

describe('customers API', () => {
  it('refuses a duplicate email', async () => {
    const cookie = await signIn();
    const body = { name: 'New Person', email: 'New@Example.com', city: 'Pune' };
    const send = () =>
      createCustomer(request('/api/customers', { method: 'POST', cookie, body }), noParams());
    expect((await send()).status).toBe(201);
    expect((await send()).status).toBe(409);
    const list = await listCustomers(
      request('/api/customers?pageSize=100', { cookie }),
      noParams(),
    );
    expect((await list.json()).total).toBe(9);
  });
});

describe('users API', () => {
  it('is limited to admins', async () => {
    const cookie = await signIn('staff@example.com');
    const response = await listUsers(request('/api/users', { cookie }), noParams());
    expect(response.status).toBe(403);
  });

  it('creates a user without exposing the hash, then blocks them', async () => {
    const cookie = await signIn();
    const created = await createUser(
      request('/api/users', {
        method: 'POST',
        cookie,
        body: {
          name: 'Nia New',
          email: 'nia@example.com',
          role: 'staff',
          password: 'a-long-password',
        },
      }),
      noParams(),
    );
    expect(created.status).toBe(201);
    const user = await created.json();
    expect(user).not.toHaveProperty('passwordHash');

    const theirs = await signIn('nia@example.com', 'a-long-password');
    await updateUser(
      request(`/api/users/${user.id}`, { method: 'PATCH', cookie, body: { isActive: false } }),
      context({ id: String(user.id) }),
    );
    const after = await listOrders(request('/api/orders', { cookie: theirs }), noParams());
    expect(after.status).toBe(401);
  });

  it('stops admins changing their own access', async () => {
    const cookie = await signIn();
    const response = await updateUser(
      request('/api/users/1', { method: 'PATCH', cookie, body: { isActive: false } }),
      context({ id: '1' }),
    );
    expect(response.status).toBe(409);
  });
});
