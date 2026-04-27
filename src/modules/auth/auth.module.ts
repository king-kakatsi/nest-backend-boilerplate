import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

// Interface Adapters
import { AuthController } from './interface-adapters/http/auth.controller';

// Use Cases (Application)
import { RegisterUseCase }             from './application/use-cases/register.use-case';
import { LoginUseCase }                from './application/use-cases/login.use-case';
import { RefreshUseCase }              from './application/use-cases/refresh.use-case';
import { LogoutUseCase }               from './application/use-cases/logout.use-case';
import { OAuthLoginUseCase }           from './application/use-cases/oauth-login.use-case';
import { VerifyEmailUseCase, SendVerificationEmailUseCase } from './application/use-cases/email-verification.use-case';
import { ForgotPasswordUseCase, ResetPasswordUseCase }      from './application/use-cases/password-reset.use-case';

// Strategies
import { JwtStrategy }        from './strategies/jwt.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';
import { GoogleStrategy }     from './strategies/google.strategy';
import { GithubStrategy }     from './strategies/github.strategy';

// Modules
import { UsersModule } from '../users/users.module';
import { MailModule } from '../mail/mail.module';


// _____________________________________________________________________________
// ________________________________ AUTH MODULE ________________________________


/**
 * AuthModule
 *
 * Assembles the Clean Architecture layers for Authentication:
 *  - Imports UsersModule to access USER_REPOSITORY
 *  - Provides all Auth use cases
 *  - Registers Passport strategies
 *  - Registers the HTTP controller
 */
@Module({
  // ============== MODULE IMPORTS ==============
  imports: [
    UsersModule, // Provides USER_REPOSITORY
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
    // ---------- Use Cases ----------
    RegisterUseCase,
    LoginUseCase,
    RefreshUseCase,
    LogoutUseCase,
    OAuthLoginUseCase,
    VerifyEmailUseCase,
    SendVerificationEmailUseCase,
    ForgotPasswordUseCase,
    ResetPasswordUseCase,

    // ---------- Strategies ----------
    JwtStrategy,
    JwtRefreshStrategy,
    GoogleStrategy,
    GithubStrategy,
  ],

  // ============== EXPORTS ==============
  exports: [
    RegisterUseCase,
    LoginUseCase,
    RefreshUseCase,
    LogoutUseCase,
    OAuthLoginUseCase,
    VerifyEmailUseCase,
    SendVerificationEmailUseCase,
    ForgotPasswordUseCase,
    ResetPasswordUseCase,
  ],
})
export class AuthModule {}


// ______________________________ END - AUTH MODULE _____________________________
// _____________________________________________________________________________
