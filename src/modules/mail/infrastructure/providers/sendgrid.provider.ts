import { Injectable, Logger } from '@nestjs/common';
import { ConfigService }     from '@nestjs/config';
import * as sgMail           from '@sendgrid/mail';
import { IMailProvider, MailOptions, MailSendResult } from '../../core/interfaces/mail-provider.interface';

// _____________________________________________________________________________
// ___________________________ SENDGRID MAIL PROVIDER __________________________


/**
 * SendGridProvider
 *
 * Infrastructure adapter: implements IMailProvider using the SendGrid Mail SDK.
 */
@Injectable()
export class SendGridProvider implements IMailProvider {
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
        cc: options.cc as string | string[],
        bcc: options.bcc as string | string[],
      });

      const messageId = response.headers['x-message-id'] as string | undefined;
      this.logger.log(`Email sent via SendGrid — status: ${response.statusCode}`);

      return { success: true, messageId };
    } catch (err) {
      this.logger.error(`SendGrid exception: ${err.message}`);
      return { success: false, error: err.message };
    }
  }
}
