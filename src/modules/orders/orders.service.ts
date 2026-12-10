import { eq, inArray, max } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  customers,
  orderItems,
  orders,
  orderStatusEvents,
  products,
  type OrderStatus,
} from '@/db/schema';
import { ConflictError, NotFoundError, ValidationError } from '@/lib/errors';
import { toPage } from '@/lib/pagination';
import { createMailer, type Mailer } from '@/modules/mail/mailer';
import { orderStatusEmail } from '@/modules/mail/templates';
import { formatOrderNumber } from './order-number';
import { canTransition } from './order-status';
import {
  findAllOrders,
  findOrderById,
  findOrderHistory,
  findOrderItems,
  findOrderPage,
} from './orders.repository';
import type { CreateOrderInput, ExportOrdersInput, ListOrdersInput } from './orders.schema';

export function listOrders(db: Db, input: ListOrdersInput) {
  const { items, total } = findOrderPage(db, input);
  return toPage(items, total, input);
}

export function listAllOrders(db: Db, input: ExportOrdersInput) {
  return findAllOrders(db, input);
}

export function getOrder(db: Db, id: number) {
  const order = findOrderById(db, id);
  if (!order) throw new NotFoundError('Order');
  return { ...order, items: findOrderItems(db, id), history: findOrderHistory(db, id) };
}

export function createOrder(db: Db, input: CreateOrderInput, userId: number) {
  const orderId = db.transaction((tx) => {
    const customer = tx.select().from(customers).where(eq(customers.id, input.customerId)).get();
    if (!customer) throw new ValidationError('That customer does not exist.');

    const catalogue = tx
      .select()
      .from(products)
      .where(
        inArray(
          products.id,
          input.items.map((item) => item.productId),
        ),
      )
      .all();
    const byId = new Map(catalogue.map((product) => [product.id, product]));

    // Prices always come from the catalogue, never from the client.
    const lines = input.items.map(({ productId, quantity }) => {
      const product = byId.get(productId);
      if (!product) throw new ValidationError('One of the products does not exist.');
      return {
        productId,
        quantity,
        productName: product.name,
        unitPriceCents: product.priceCents,
      };
    });

    const now = new Date();
    const lastId =
      tx
        .select({ value: max(orders.id) })
        .from(orders)
        .get()?.value ?? 0;
    const order = tx
      .insert(orders)
      .values({
        orderNumber: formatOrderNumber(lastId + 1),
        customerId: customer.id,
        status: 'pending',
        totalCents: lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0),
        placedAt: now,
        updatedAt: now,
      })
      .returning()
      .get();

    tx.insert(orderItems)
      .values(lines.map((line) => ({ ...line, orderId: order.id })))
      .run();
    tx.insert(orderStatusEvents)
      .values({ orderId: order.id, toStatus: 'pending', changedByUserId: userId, createdAt: now })
      .run();
    return order.id;
  });

  return getOrder(db, orderId);
}

export function updateOrderStatus(
  db: Db,
  id: number,
  status: OrderStatus,
  userId: number,
  mailer: Mailer = createMailer(db),
) {
  const order = findOrderById(db, id);
  if (!order) throw new NotFoundError('Order');
  if (!canTransition(order.status, status)) {
    throw new ConflictError(`A ${order.status} order cannot be changed to ${status}.`);
  }

  const now = new Date();
  db.transaction((tx) => {
    tx.update(orders).set({ status, updatedAt: now }).where(eq(orders.id, id)).run();
    tx.insert(orderStatusEvents)
      .values({
        orderId: id,
        fromStatus: order.status,
        toStatus: status,
        changedByUserId: userId,
        createdAt: now,
      })
      .run();
  });

  mailer.send(
    orderStatusEmail({
      to: order.customerEmail,
      customerName: order.customerName,
      orderNumber: order.orderNumber,
      status,
    }),
  );
  return getOrder(db, id);
}
