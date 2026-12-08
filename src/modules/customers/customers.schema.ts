import { z } from 'zod';
import { emailSchema } from '@/modules/auth/auth.schema';

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name.').max(80),
  email: emailSchema,
  city: z.string().trim().min(2, 'Enter a city.').max(80),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
