import { Injectable, Logger } from '@nestjs/common';
import { ConfigService }     from '@nestjs/config';
import { Resend }            from 'resend';
import { IMailProvider, MailOptions, MailSendResult } from '../../core/interfaces/mail-provider.interface';

// _____________________________________________________________________________
// ___________________________ RESEND MAIL PROVIDER ____________________________


/**
 * ResendProvider
 *
 * Infrastructure adapter: implements IMailProvider using the Resend SDK.
 * Config: MAIL_PROVIDER=resend, RESEND_API_KEY=re_xxxxx
 */
@Injectable()
export class ResendProvider implements IMailProvider {
  readonly providerName = 'resend';
  private readonly client: Resend;
  private readonly logger = new Logger(ResendProvider.name);

  constructor(private configService: ConfigService) {
    this.client = new Resend(this.configService.get<string>('mail.resend.apiKey'));
  }

  async send(options: MailOptions): Promise<MailSendResult> {
    const from = `${this.configService.get('mail.from.name')} <${this.configService.get('mail.from.email')}>`;

    try {
      const { data, error } = await this.client.emails.send({
        from,
        to: Array.isArray(options.to) ? options.to : [options.to],
        subject: options.subject,
        html: options.html,
        cc: options.cc as any,
        bcc: options.bcc as any,
      });

      if (error) {
        this.logger.error(`Resend error: ${error.message}`);
        return { success: false, error: error.message };
      }

      this.logger.log(`Email sent via Resend — id: ${data?.id}`);

      return { success: true, messageId: data?.id };
    } catch (err) {
      this.logger.error(`Resend exception: ${err.message}`);
      return { success: false, error: err.message };
    }
  }
}
