import { Injectable, Logger, Inject } from '@nestjs/common';
import {
  MAIL_PROVIDER,
  IMailProvider,
  MailOptions,
  MailSendResult,
} from '../core/interfaces/mail-provider.interface';


// _____________________________________________________________________________
// ________________________________ MAIL SERVICE _______________________________


/**
 * MailService
 *
 * Application layer service: orchestrates high-level email dispatch.
 * Acts as an abstraction layer over external IMailProvider implementations.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    @Inject(MAIL_PROVIDER)
    private readonly provider: IMailProvider
  ) {
    this.logger.log(`Mail provider: ${this.provider.providerName}`);
  }


  /**
   * send
   *
   * Low-level method to dispatch a generic email via the configured provider.
   */
  send(options: MailOptions): Promise<MailSendResult> {
    return this.provider.send(options);
  }


  /**
   * sendWelcome
   *
   * Sends a welcome email to a newly registered user.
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
