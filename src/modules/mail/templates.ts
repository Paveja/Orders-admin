import type { OrderStatus } from '@/db/schema';
import type { MailMessage } from './mailer';

export function welcomeEmail(user: { name: string; email: string }): MailMessage {
  return {
    to: user.email,
    subject: 'Your Orders Admin account',
    body: `Hi ${user.name},\n\nAn account has been created for you. Your administrator will share your first password.`,
  };
}

export function orderStatusEmail(input: {
  to: string;
  customerName: string;
  orderNumber: string;
  status: OrderStatus;
}): MailMessage {
  return {
    to: input.to,
    subject: `Order ${input.orderNumber} is ${input.status}`,
    body: `Hi ${input.customerName},\n\nYour order ${input.orderNumber} is now ${input.status}.`,
  };
}
