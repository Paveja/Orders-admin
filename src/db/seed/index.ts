import { count } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  customers,
  orderItems,
  orders,
  orderStatusEvents,
  products,
  users,
  type OrderStatus,
} from '@/db/schema';
import { hashPassword } from '@/modules/auth/password';
import { formatOrderNumber } from '@/modules/orders/order-number';
import { CITIES, DEMO_PASSWORD, DEMO_USERS, FIRST_NAMES, LAST_NAMES, PRODUCTS } from './data';
import { createRandom, type Random } from './random';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface SeedOptions {
  now?: Date;
  customerCount?: number;
  orderCount?: number;
  /** Orders are spread over this many days before `now`. */
  historyDays?: number;
}

/** Recent orders are still moving; older ones have mostly finished, with a few stuck. */
function statusForAge(ageDays: number, random: Random): OrderStatus {
  const roll = random.next();
  if (ageDays < 7) return roll < 0.5 ? 'pending' : 'paid';
  if (ageDays < 21) return roll < 0.3 ? 'paid' : roll < 0.75 ? 'shipped' : 'delivered';
  if (roll < 0.04) return 'pending';
  if (roll < 0.08) return 'paid';
  if (roll < 0.12) return 'shipped';
  if (roll < 0.86) return 'delivered';
  return roll < 0.94 ? 'cancelled' : 'refunded';
}

export function seed(db: Db, options: SeedOptions = {}) {
  const { now = new Date(), customerCount = 48, orderCount = 640, historyDays = 540 } = options;
  const random = createRandom(42);
  const start = new Date(now.getTime() - historyDays * DAY_MS);
  const passwordHash = hashPassword(DEMO_PASSWORD);

  db.transaction((tx) => {
    for (const user of DEMO_USERS) {
      tx.insert(users)
        .values({ ...user, passwordHash, createdAt: start, updatedAt: start })
        .run();
    }

    const productRows = PRODUCTS.map((product) =>
      tx.insert(products).values(product).returning().get(),
    );

    const customerIds = Array.from({ length: customerCount }, (_, index) => {
      const first = random.pick(FIRST_NAMES);
      const last = random.pick(LAST_NAMES);
      const handle = `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, '');
      return tx
        .insert(customers)
        .values({
          name: `${first} ${last}`,
          email: `${handle}${index + 1}@example.com`,
          city: random.pick(CITIES),
          createdAt: start,
        })
        .returning()
        .get().id;
    });

    // Sorted so order numbers follow the order in which orders were placed.
    const placedTimes = Array.from(
      { length: orderCount },
      () => start.getTime() + Math.floor(random.next() * historyDays * DAY_MS),
    ).sort((a, b) => a - b);

    placedTimes.forEach((time, index) => {
      const placedAt = new Date(time);
      const lines = Array.from({ length: random.int(1, 3) }, () => ({
        product: random.pick(productRows),
        quantity: random.int(1, 3),
      }));
      const totalCents = lines.reduce(
        (sum, line) => sum + line.product.priceCents * line.quantity,
        0,
      );
      const status = statusForAge((now.getTime() - time) / DAY_MS, random);

      const order = tx
        .insert(orders)
        .values({
          orderNumber: formatOrderNumber(index + 1),
          customerId: random.pick(customerIds),
          status,
          totalCents,
          placedAt,
          updatedAt: placedAt,
        })
        .returning()
        .get();

      for (const { product, quantity } of lines) {
        tx.insert(orderItems)
          .values({
            orderId: order.id,
            productId: product.id,
            productName: product.name,
            quantity,
            unitPriceCents: product.priceCents,
          })
          .run();
      }
      tx.insert(orderStatusEvents)
        .values({ orderId: order.id, toStatus: status, createdAt: placedAt })
        .run();
    });
  });
}

export function seedIfEmpty(db: Db, options?: SeedOptions): boolean {
  const existing = db.select({ value: count() }).from(users).get();
  if (existing && existing.value > 0) return false;
  seed(db, options);
  return true;
}
