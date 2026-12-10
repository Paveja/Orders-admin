import { z } from 'zod';
import { ORDER_STATUSES } from '@/db/schema';
import { paginationSchema } from '@/lib/pagination';

export const ORDER_SORT_FIELDS = ['placedAt', 'total'] as const;

export const listOrdersSchema = paginationSchema.extend({
  search: z.string().trim().max(100).default(''),
  status: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.enum(ORDER_STATUSES).optional(),
  ),
  sort: z.enum(ORDER_SORT_FIELDS).default('placedAt'),
  direction: z.enum(['asc', 'desc']).default('desc'),
});

export const exportOrdersSchema = listOrdersSchema.omit({ page: true, pageSize: true });

export const createOrderSchema = z.object({
  customerId: z.number().int().positive('Choose a customer.'),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive('Choose a product.'),
        quantity: z.number().int().min(1, 'Quantity must be at least 1.').max(100),
      }),
    )
    .min(1, 'Add at least one item.')
    .max(50),
});

export const updateOrderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

export type ListOrdersInput = z.infer<typeof listOrdersSchema>;
export type ExportOrdersInput = z.infer<typeof exportOrdersSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
