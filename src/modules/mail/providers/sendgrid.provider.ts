import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sgMail from '@sendgrid/mail';
import { MailProvider, MailOptions, MailSendResult } from '../interfaces/mail-provider.interface';

/**
 * SendGrid Mail Provider
 */
@Injectable()
export class SendGridProvider implements MailProvider {
  readonly providerName = 'sendgrid';
  private readonly logger = new Logger(SendGridProvider.name);
  private readonly fromName: string;
  private readonly fromEmail: string;

  constructor(private configService: ConfigService) {
    sgMail.setApiKey(this.configService.get<string>('mail.sendgrid.apiKey'));
    this.fromName = this.configService.get<string>('mail.from.name');
    this.fromEmail = this.configService.get<string>('mail.from.email');
  }

  async send(options: MailOptions): Promise<MailSendResult> {
    try {
      const [response] = await sgMail.send({
        from: { name: this.fromName, email: this.fromEmail },
        to: options.to as string | string[],
        subject: options.subject,
        html: options.html,
        text: options.text,
        replyTo: options.replyTo,
        cc: options.cc as string | string[],
        bcc: options.bcc as string | string[],
      });

      const messageId = response.headers['x-message-id'] as string | undefined;
      this.logger.log(`Email sent via SendGrid — status: ${response.statusCode}`);

      return { success: true, messageId, provider: this.providerName };
    } catch (err) {
      this.logger.error(`SendGrid exception: ${err.message}`);

      return { success: false, provider: this.providerName, error: err.message };
    }
  }
}
