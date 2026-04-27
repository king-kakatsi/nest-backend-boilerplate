import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { QUEUE_NAMES } from './jobs.constants';
import { MailProcessor } from './queues/mail.processor';
import { MailModule } from '../modules/mail/mail.module';
import { UsersModule } from '../modules/users/users.module';
import { CleanExpiredTokensJob } from './cron/clean-expired-tokens.job';

// _____________________________________________________________________________
// _________________________________ JOBS MODULE ________________________________


/**
 * JobsModule
 *
 * Infrastructure module: manages all background processing.
 *  - Scheduling: manages periodic tasks (CRON)
 *  - Queuing:    manages asynchronous background jobs (BullMQ + Redis)
 */
@Module({
  imports: [
    // ---------- Scheduling (Cron) ----------
    ScheduleModule.forRoot(),

    // ---------- Queuing (BullMQ) ----------
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host:     configService.get<string>('redis.host'),
          port:     configService.get<number>('redis.port'),
          password: configService.get<string>('redis.password'),
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
          removeOnComplete: true,
        },
      }),
      inject: [ConfigService],
    }),

    // Register Queues
    BullModule.registerQueue(
      { name: QUEUE_NAMES.MAIL },
      { name: QUEUE_NAMES.NOTIFICATIONS },
    ),

    // Necessary modules for processors/jobs
    MailModule,
    UsersModule,
  ],
  providers: [
    // Processors (Consumers)
    MailProcessor,

    // Cron Jobs
    CleanExpiredTokensJob,
  ],
  exports: [
    BullModule, // Exporting to allow adding jobs from other modules
  ],
})
export class JobsModule {}
