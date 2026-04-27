import { Injectable, Logger, Inject } from '@nestjs/common';
import {
  MAIL_PROVIDER,
  MailProvider,
  MailOptions,
  MailSendResult,
} from './interfaces/mail-provider.interface';





// _____________________________________________________________________________
// ________________________________ MAIL SERVICE _______________________________


/**
 * MailService
 * 
 * Service responsible for dispatching emails throughout the application. 
 * 
 * It acts as an abstraction layer over specific email providers (e.g., SMTP, 
 * Mailgun, AWS SES), ensuring that the application logic remains decoupled 
 * from the underlying transmission mechanism. It provides high-level 
 * methods for common system notifications like welcome emails, verification 
 * requests, and password recovery.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);


  constructor(@Inject(MAIL_PROVIDER) private readonly provider: MailProvider) {
    this.logger.log(`Mail provider: ${this.provider.providerName}`);
  }


  /**
   * send
   * 
   * Low-level method to dispatch a generic email via the configured provider.
   * 
   * @param {MailOptions} options Configuration for the email (to, subject, body, etc.)
   * @returns {Promise<MailSendResult>} Outcome of the transmission attempt
   */
  send(options: MailOptions): Promise<MailSendResult> {
    return this.provider.send(options);
  }


  /**
   * sendWelcome
   * 
   * Sends a welcome email to a newly registered user.
   * 
   * @param {string} to Recipient email address
   * @param {string} firstName User's first name for personalization
   * @returns {Promise<MailSendResult>} Outcome of the transmission
   */
  async sendWelcome(to: string, firstName: string): Promise<MailSendResult> {
    return this.send({
      to,
      subject: 'Welcome!',
      html: `<h1>Welcome, ${firstName}!</h1><p>Your account has been created successfully.</p>`,
    });
  }


  /**
   * sendPasswordReset
   * 
   * Sends a password reset link to a user.
   * 
   * @param {string} to Recipient email address
   * @param {string} resetUrl Unique URL for resetting the password
   * @returns {Promise<MailSendResult>} Outcome of the transmission
   */
  async sendPasswordReset(to: string, resetUrl: string): Promise<MailSendResult> {
    return this.send({
      to,
      subject: 'Reset your password',
      html: `<h1>Password Reset</h1><p>Click below to reset your password. Expires in 1h.</p><a href="${resetUrl}">Reset Password</a>`,
    });
  }


  /**
   * sendEmailVerification
   * 
   * Sends an email verification link to a user.
   * 
   * @param {string} to Recipient email address
   * @param {string} verifyUrl Unique URL for verifying the email address
   * @returns {Promise<MailSendResult>} Outcome of the transmission
   */
  async sendEmailVerification(to: string, verifyUrl: string): Promise<MailSendResult> {
    return this.send({
      to,
      subject: 'Verify your email address',
      html: `<h1>Verify your email</h1><a href="${verifyUrl}">Verify Email</a>`,
    });
  }
}


// ______________________________ END - MAIL SERVICE ___________________________
// _____________________________________________________________________________
