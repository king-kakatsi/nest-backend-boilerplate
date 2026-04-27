import { Module }         from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

// Application
import { MailService }   from './application/mail.service';

// Domain (Core)
import { MAIL_PROVIDER } from './core/interfaces/mail-provider.interface';

// Infrastructure (Adapters)
import { ResendProvider }   from './infrastructure/providers/resend.provider';
import { SendGridProvider } from './infrastructure/providers/sendgrid.provider';


// _____________________________________________________________________________
// ________________________________ MAIL MODULE ________________________________


/**
 * MailModule
 *
 * Assembles the Clean Architecture layers for Mailing:
 *  - Core:           Defines injection port for Providers
 *  - Infrastructure: Implements external integrations (Resend, SendGrid)
 *  - Application:    Orchestrates email dispatch via the unified MailService
 */
@Module({
  // ============== MODULE IMPORTS ==============
  imports: [
    ConfigModule,
  ],

  // ============== PROVIDERS ==============
  providers: [
    // ---------- Dynamic Mail Provider (Infrastructure → Port) ----------
    {
      provide: MAIL_PROVIDER,
      useFactory: (configService: ConfigService) => {
        const provider = configService.get<string>('mail.provider');

        switch (provider) {
          case 'resend':
            return new ResendProvider(configService);

          case 'sendgrid':
            return new SendGridProvider(configService);

          default:
            throw new Error(`Unknown mail provider: "${provider}". Check MAIL_PROVIDER in .env`);
        }
      },
      inject: [ConfigService],
    },

    // ---------- Core Mail Service (Application) ----------
    MailService,
  ],

  // ============== EXPORTS ==============
  exports: [
    MailService,
  ],
})
export class MailModule {}


// ______________________________ END - MAIL MODULE _____________________________
// _____________________________________________________________________________
