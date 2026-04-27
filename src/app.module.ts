import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';

import configuration from './config/configuration';
import { validationSchema } from './config/validation.schema';

import { AuthModule }      from './modules/auth/auth.module';
import { UsersModule }     from './modules/users/users.module';
import { MailModule }      from './modules/mail/mail.module';
import { StorageModule }   from './modules/storage/storage.module';
import { HealthModule }    from './modules/health/health.module';
import { EventsModule }    from './modules/events/events.module';
import { JobsModule }      from './jobs/jobs.module';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';





// _____________________________________________________________________________
// ________________________________ APP MODULE _________________________________


/**
 * AppModule
 * 
 * Root module of the application. 
 * 
 * It manages the core infrastructure of the NestJS backend, including 
 * global configuration, database persistence with Mongoose, and 
 * rate-limiting with the Throttler module. It integrates all feature 
 * modules (Auth, Users, Mail, Storage) and registers global application 
 * concerns such as authentication guards, role guards, exception filters, 
 * and response interceptors.
 */
@Module({
  // ============== MODULE IMPORTS ==============
  imports: [
    // ---------- Global Configuration ----------
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
    }),

    // ---------- Database Connectivity ----------
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('database.uri'),
      }),
    }),

    // ---------- Rate Limiting ----------
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('throttle.ttl'),
          limit: config.get<number>('throttle.limit'),
        },
      ],
    }),

    // ---------- Feature Modules ----------
    AuthModule,
    UsersModule,
    MailModule,
    StorageModule,
    HealthModule,
    EventsModule,
    JobsModule,
  ],
  // ============== END - MODULE IMPORTS ==============

  // ============== GLOBAL PROVIDERS ==============
  providers: [
    // ---------- Global Guards ----------
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },

    // ---------- Global Filters ----------
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },

    // ---------- Global Interceptors ----------
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
  ],
  // ============== END - GLOBAL PROVIDERS ==============
})
export class AppModule {}


// ______________________________ END - APP MODULE _____________________________
// _____________________________________________________________________________
