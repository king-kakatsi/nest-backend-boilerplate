


// _____________________________________________________________________________
// __________________________ MAIL PROVIDER INTERFACE __________________________


/**
 * MAIL_PROVIDER
 *
 * Injection token used to bind a concrete mail provider to the application.
 */
export const MAIL_PROVIDER = Symbol('IMailProvider');


/**
 * MailOptions
 *
 * Configuration for a single email transmission.
 */
export interface MailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: any[];
}


/**
 * MailSendResult
 *
 * Standardized response format for all email transmission attempts.
 */
export interface MailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}


/**
 * IMailProvider
 *
 * Port (interface) for external email delivery services.
 * Allows the application to swap providers (Resend, SendGrid, etc.)
 * without modifying business logic.
 */
export interface IMailProvider {
  readonly providerName: string;
  send(options: MailOptions): Promise<MailSendResult>;
}


// ________________________ END - MAIL PROVIDER INTERFACE ______________________
// _____________________________________________________________________________
