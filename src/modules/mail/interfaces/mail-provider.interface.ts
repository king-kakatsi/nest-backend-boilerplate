/**
 * MailProvider Interface
 *
 * Every mail provider (Resend, SendGrid, Nodemailer, etc.) must implement this interface.
 * MailService only knows this contract, not specific implementations.
 *
 * To add a new provider:
 *   1. Create `src/modules/mail/providers/<name>.provider.ts`
 *   2. Implement MailProvider
 *   3. Register it in mail.module.ts
 *   4. Set MAIL_PROVIDER=<name> in .env
 */
export interface MailOptions {
  to: string | string[];
  subject: string;

  /** Plain text fallback */
  text?: string;

  /** HTML body (prioritized over text) */
  html?: string;

  /** Prebuilt template name (resolved by the service) */
  template?: string;

  /** Variables injected into the template */
  templateData?: Record<string, unknown>;

  /** Reply-to address */
  replyTo?: string;

  /** CC recipients */
  cc?: string | string[];

  /** BCC recipients */
  bcc?: string | string[];
}

export interface MailSendResult {
  success: boolean;
  messageId?: string;
  provider: string;
  error?: string;
}

export interface MailProvider {
  readonly providerName: string;

  send(options: MailOptions): Promise<MailSendResult>;
}

export const MAIL_PROVIDER = 'MAIL_PROVIDER';
