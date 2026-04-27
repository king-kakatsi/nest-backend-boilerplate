import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailService } from './mail.service';
import { MAIL_PROVIDER } from './interfaces/mail-provider.interface';
import { ResendProvider } from './providers/resend.provider';
import { SendGridProvider } from './providers/sendgrid.provider';
// import { NodemailerProvider } from './providers/nodemailer.provider'; // future





// _____________________________________________________________________________
// ________________________________ MAIL MODULE ________________________________


/**
 * MailModule
 * 
 * Central module for managing email communications.
 * 
 * This module implements a dynamic provider pattern, allowing the application 
 * to switch between different email delivery services (e.g., Resend, SendGrid) 
 * at runtime based on environment configuration. It encapsulates the complex 
 * provider selection logic within a factory and provides a unified 
 * MailService for use throughout the rest of the application.
 *
 * To add a new provider:
 *   1. Create the provider implementation in the ./providers/ directory.
 *   2. Import the new provider class into this module.
 *   3. Update the provider factory switch-case below.
 *   4. Configure MAIL_PROVIDER in the .env file.
 */
@Module({
  // ============== MODULE IMPORTS ==============
  imports: [
    ConfigModule,
  ],

  // ============== PROVIDERS ==============
  providers: [
    // ---------- Dynamic Mail Provider ----------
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

    // ---------- Core Mail Service ----------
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
