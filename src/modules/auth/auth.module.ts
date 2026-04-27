import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { MailModule } from '../mail/mail.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { GithubStrategy } from './strategies/github.strategy';





// _____________________________________________________________________________
// ________________________________ AUTH MODULE ________________________________


/**
 * AuthModule
 * 
 * Central module for all authentication-related concerns.
 * 
 * It coordinates user authentication flows by integrating Passport strategies 
 * (JWT, Google, GitHub) and managing the AuthService. It imports essential 
 * modules like UsersModule for persistence and MailModule for account 
 * notifications, and registers the JwtModule for token generation.
 */
@Module({
  // ============== MODULE IMPORTS ==============
  imports: [
    UsersModule,
    MailModule,
    PassportModule,
    JwtModule.register({}),
  ],

  // ============== CONTROLLERS ==============
  controllers: [
    AuthController,
  ],

  // ============== PROVIDERS ==============
  providers: [
    AuthService,
    JwtStrategy,
    JwtRefreshStrategy,
    GoogleStrategy,
    GithubStrategy,
  ],

  // ============== EXPORTS ==============
  exports: [
    AuthService,
  ],
})
export class AuthModule {}


// ______________________________ END - AUTH MODULE _____________________________
// _____________________________________________________________________________
