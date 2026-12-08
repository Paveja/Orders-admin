import { z } from 'zod';
import { USER_ROLES } from '@/db/schema';
import { emailSchema, newPasswordSchema } from '@/modules/auth/auth.schema';

const nameSchema = z.string().trim().min(2, 'Enter a name.').max(80);

export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  role: z.enum(USER_ROLES),
  password: newPasswordSchema,
});

export const updateUserSchema = z
  .object({ role: z.enum(USER_ROLES), isActive: z.boolean() })
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'Nothing to update.');

export const updateProfileSchema = z.object({ name: nameSchema });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.').max(128),
  newPassword: newPasswordSchema,
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
