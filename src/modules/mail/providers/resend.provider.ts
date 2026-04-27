import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { MailProvider, MailOptions, MailSendResult } from '../interfaces/mail-provider.interface';

/**
 * Resend Mail Provider — https://resend.com/docs
 * Config: MAIL_PROVIDER=resend, RESEND_API_KEY=re_xxxxx
 */
@Injectable()
export class ResendProvider implements MailProvider {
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
        text: options.text,
        reply_to: options.replyTo,
        cc: options.cc as any,
        bcc: options.bcc as any,
      });

      if (error) {
        this.logger.error(`Resend error: ${error.message}`);

        return { success: false, provider: this.providerName, error: error.message };
      }

      this.logger.log(`Email sent via Resend — id: ${data?.id}`);

      return { success: true, messageId: data?.id, provider: this.providerName };
    } catch (err) {
      this.logger.error(`Resend exception: ${err.message}`);

      return { success: false, provider: this.providerName, error: err.message };
    }
  }
}
