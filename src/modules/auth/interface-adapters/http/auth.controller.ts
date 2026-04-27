import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Req,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { Request }   from 'express';

import { RegisterUseCase }             from '../../application/use-cases/register.use-case';
import { LoginUseCase }                from '../../application/use-cases/login.use-case';
import { RefreshUseCase }              from '../../application/use-cases/refresh.use-case';
import { LogoutUseCase }               from '../../application/use-cases/logout.use-case';
import { OAuthLoginUseCase }           from '../../application/use-cases/oauth-login.use-case';
import { VerifyEmailUseCase, SendVerificationEmailUseCase } from '../../application/use-cases/email-verification.use-case';
import { ForgotPasswordUseCase, ResetPasswordUseCase }      from '../../application/use-cases/password-reset.use-case';

import { RegisterDto, LoginDto, ForgotPasswordDto, ResetPasswordDto } from './dtos/auth.dto';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { CurrentUser }  from '../../../../common/decorators/current-user.decorator';
import { Public }       from '../../../../common/decorators/public.decorator';
import { UserEntity }   from '../../../users/core/entities/user.entity';


// _____________________________________________________________________________
// _______________________________ AUTH CONTROLLER _____________________________


/**
 * AuthController
 *
 * Interface adapter: handles HTTP requests for the authentication lifecycle.
 * Delegates all logic to specialized application use cases.
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUseCase:              RegisterUseCase,
    private readonly loginUseCase:                 LoginUseCase,
    private readonly refreshUseCase:               RefreshUseCase,
    private readonly logoutUseCase:                LogoutUseCase,
    private readonly oauthLoginUseCase:            OAuthLoginUseCase,
    private readonly verifyEmailUseCase:           VerifyEmailUseCase,
    private readonly sendVerificationEmailUseCase: SendVerificationEmailUseCase,
    private readonly forgotPasswordUseCase:         ForgotPasswordUseCase,
    private readonly resetPasswordUseCase:           ResetPasswordUseCase,
  ) {}


  // ___________________________________________________________________________
  // __________________________________ LOCAL __________________________________


  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered, verification email sent' })
  register(@Body() dto: RegisterDto) {
    return this.registerUseCase.execute(dto);
  }


  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email & password' })
  login(@Body() dto: LoginDto) {
    return this.loginUseCase.execute(dto);
  }


  @Post('refresh')
  @Public()
  @UseGuards(AuthGuard('jwt-refresh'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  refresh(@CurrentUser() user: UserEntity) {
    return this.refreshUseCase.execute(user);
  }


  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Logout (invalidate refresh token)' })
  logout(@CurrentUser() user: UserEntity) {
    return this.logoutUseCase.execute(user.id);
  }


  // ________________________________ END - LOCAL ______________________________
  // ___________________________________________________________________________


  // ___________________________________________________________________________
  // ____________________________ EMAIL VERIFICATION ___________________________


  @Get('verify-email')
  @Public()
  @ApiOperation({ summary: 'Verify email address via token link' })
  verifyEmail(@Query('token') token: string) {
    return this.verifyEmailUseCase.execute(token);
  }


  @Post('resend-verification')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Resend email verification link' })
  resendVerification(@CurrentUser() user: UserEntity) {
    return this.sendVerificationEmailUseCase.execute(user.id, user.email);
  }


  // __________________________ END - EMAIL VERIFICATION _______________________
  // ___________________________________________________________________________


  // ___________________________________________________________________________
  // ______________________________ PASSWORD RESET _____________________________


  @Post('forgot-password')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset email' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.forgotPasswordUseCase.execute(dto.email);
  }


  @Post('reset-password')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with token from email' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.resetPasswordUseCase.execute(dto.token, dto.password);
  }


  // ____________________________ END - PASSWORD RESET _________________________
  // ___________________________________________________________________________


  // ___________________________________________________________________________
  // _______________________________ OAUTH FLOWS _______________________________


  @Get('google')
  @Public()
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Redirect to Google OAuth' })
  googleAuth() {}


  @Get('google/callback')
  @Public()
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Google OAuth callback' })
  googleCallback(@Req() req: Request & { user: UserEntity }) {
    return this.oauthLoginUseCase.execute(req.user);
  }


  @Get('github')
  @Public()
  @UseGuards(AuthGuard('github'))
  @ApiOperation({ summary: 'Redirect to GitHub OAuth' })
  githubAuth() {}


  @Get('github/callback')
  @Public()
  @UseGuards(AuthGuard('github'))
  @ApiOperation({ summary: 'GitHub OAuth callback' })
  githubCallback(@Req() req: Request & { user: UserEntity }) {
    return this.oauthLoginUseCase.execute(req.user);
  }
}
