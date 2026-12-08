import type { Db } from '@/db/client';
import { emails } from '@/db/schema';
import { logger } from '@/lib/logger';

export interface MailMessage {
  to: string;
  subject: string;
  body: string;
}

export interface Mailer {
  send(message: MailMessage): void;
}

/**
 * Records messages in the database instead of delivering them. They are listed on the
 * Email log page. Swap this factory to plug in a real provider.
 */
export function createMailer(db: Db): Mailer {
  return {
    send({ to, subject, body }) {
      db.insert(emails).values({ toAddress: to, subject, body, createdAt: new Date() }).run();
      logger.info('Email queued', { to, subject });
    },
  };
}
