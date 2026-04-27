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
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, ForgotPasswordDto, ResetPasswordDto } from './dto/auth.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserDocument } from '../users/schemas/user.schema';





// _____________________________________________________________________________
// _______________________________ AUTH CONTROLLER _____________________________


/**
 * AuthController
 * 
 * Controller responsible for handling user authentication lifecycle events.
 * It provides endpoints for account registration, credential-based login, 
 * session token management, and social OAuth2 integrations.
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}


  // ___________________________________________________________________________
  // __________________________________ LOCAL __________________________________


  /**
   * register
   * 
   * Registers a new user account in the system.
   * 
   * @param {RegisterDto} dto Data for new user registration
   * @returns {Promise<UserDocument>} The created user record
   */
  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered, verification email sent' })
  @ApiResponse({ status: 409, description: 'Email already in use' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }


  /**
   * login
   * 
   * Authenticates a user using email and password credentials.
   * 
   * @param {LoginDto} dto Login credentials
   * @returns {Promise<AuthTokens>} Access and Refresh tokens
   */
  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email & password' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }


  /**
   * refresh
   * 
   * Rotates and issues new access/refresh tokens using a valid refresh token.
   * 
   * @param {UserDocument} user The user identified by the refresh token
   * @returns {Promise<AuthTokens>} New Access and Refresh tokens
   */
  @Post('refresh')
  @Public()
  @UseGuards(AuthGuard('jwt-refresh'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  refresh(@CurrentUser() user: UserDocument) {
    return this.authService.refresh(user);
  }


  /**
   * logout
   * 
   * Invalidates the current refresh token and signs the user out of the current session.
   * 
   * @param {UserDocument} user The currently authenticated user
   * @returns {Promise<void>}
   */
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Logout (invalidate refresh token)' })
  logout(@CurrentUser() user: UserDocument) {
    return this.authService.logout(user._id.toString());
  }


  // ________________________________ END - LOCAL ______________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // ____________________________ EMAIL VERIFICATION ___________________________


  /**
   * verifyEmail
   * 
   * Validates a verification token sent to the user's email address.
   * 
   * @param {string} token The unique verification token
   * @returns {Promise<void>}
   */
  @Get('verify-email')
  @Public()
  @ApiOperation({ summary: 'Verify email address via token link' })
  @ApiResponse({ status: 200, description: 'Email verified successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  verifyEmail(@Query('token') token: string) {
    return this.authService.verifyEmail(token);
  }


  /**
   * resendVerification
   * 
   * Manually triggers a new verification email for the authenticated user.
   * 
   * @param {UserDocument} user The current user requesting resend
   * @returns {Promise<void>}
   */
  @Post('resend-verification')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Resend email verification link' })
  resendVerification(@CurrentUser() user: UserDocument) {
    return this.authService.sendVerificationEmail(user._id.toString(), user.email);
  }


  // __________________________ END - EMAIL VERIFICATION _______________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // ______________________________ PASSWORD RESET _____________________________


  /**
   * forgotPassword
   * 
   * Initiates the password recovery process by sending a reset link.
   * 
   * @param {ForgotPasswordDto} dto Data containing the user's email
   * @returns {Promise<void>}
   */
  @Post('forgot-password')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset email' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }


  /**
   * resetPassword
   * 
   * Finalizes the password recovery process using a valid reset token.
   * 
   * @param {ResetPasswordDto} dto Data containing the token and new password
   * @returns {Promise<void>}
   */
  @Post('reset-password')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with token from email' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.password);
  }


  // ____________________________ END - PASSWORD RESET _________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // _______________________________ GOOGLE OAUTH ______________________________


  /**
   * googleAuth
   * 
   * Initiates the Google OAuth2 authentication flow.
   */
  @Get('google')
  @Public()
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Redirect to Google OAuth' })
  googleAuth() {
    // Guard handles redirect
  }


  /**
   * googleCallback
   * 
   * Callback endpoint for Google OAuth2 success redirection.
   * 
   * @param {Req} req Express request object containing the provider-authenticated user
   * @returns {Promise<AuthTokens>} Access and Refresh tokens
   */
  @Get('google/callback')
  @Public()
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Google OAuth callback' })
  googleCallback(@Req() req: Request & { user: UserDocument }) {
    return this.authService.oauthLogin(req.user);
  }


  // ____________________________ END - GOOGLE OAUTH ___________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // _______________________________ GITHUB OAUTH ______________________________


  /**
   * githubAuth
   * 
   * Initiates the GitHub OAuth2 authentication flow.
   */
  @Get('github')
  @Public()
  @UseGuards(AuthGuard('github'))
  @ApiOperation({ summary: 'Redirect to GitHub OAuth' })
  githubAuth() {
    // Guard handles redirect
  }


  /**
   * githubCallback
   * 
   * Callback endpoint for GitHub OAuth2 success redirection.
   * 
   * @param {Req} req Express request object containing the provider-authenticated user
   * @returns {Promise<AuthTokens>} Access and Refresh tokens
   */
  @Get('github/callback')
  @Public()
  @UseGuards(AuthGuard('github'))
  @ApiOperation({ summary: 'GitHub OAuth callback' })
  githubCallback(@Req() req: Request & { user: UserDocument }) {
    return this.authService.oauthLogin(req.user);
  }


  // ____________________________ END - GITHUB OAUTH ___________________________
  // ___________________________________________________________________________
}


// _____________________________ END - AUTH CONTROLLER __________________________
// _____________________________________________________________________________
