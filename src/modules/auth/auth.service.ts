import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { UserDocument, OAuthProvider, UserRole } from '../users/schemas/user.schema';
import { JwtPayload } from './strategies/jwt.strategy';





export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}


// _____________________________________________________________________________
// ________________________________ AUTH SERVICE _______________________________


/**
 * AuthService
 * 
 * Service responsible for orchestrating the authentication lifecycle, 
 * including registration, credential validation, JWT issuance, OAuth flows, 
 * and account verification/recovery.
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}


  // ___________________________________________________________________________
  // ______________________________ REGISTRATION _______________________________


  /**
   * register
   * 
   * Orchestrates the creation of a new local user account and generates initial tokens.
   * 
   * @param {RegisterDto} dto Data for account registration
   * @returns {Promise<{ user: UserDocument; tokens: AuthTokens }>} User record and session tokens
   * @throws {ConflictException} If the email is already in use
   */
  async register(dto: RegisterDto): Promise<{ user: UserDocument; tokens: AuthTokens }> {
    const existing = await this.usersService.findByEmail(dto.email);

    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.usersService.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      password: passwordHash,
      provider: OAuthProvider.LOCAL,
      roles: [UserRole.USER],
    });

    const tokens = await this.generateTokens(user);
    await this.usersService.setRefreshToken(user._id.toString(), tokens.refreshToken);

    // Asynchronously send verification email
    this.sendVerificationEmail(user._id.toString(), user.email).catch((err: Error) => {
      this.logger.error(`Failed to send verification email: ${err.message}`);
    });

    return { user, tokens };
  }


  // ____________________________ END - REGISTRATION ___________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // __________________________________ LOGIN __________________________________


  /**
   * login
   * 
   * Validates user credentials and issues session tokens upon success.
   * 
   * @param {LoginDto} dto Login credentials
   * @returns {Promise<{ user: UserDocument; tokens: AuthTokens }>} User record and session tokens
   * @throws {UnauthorizedException} On invalid credentials or disabled account
   */
  async login(dto: LoginDto): Promise<{ user: UserDocument; tokens: AuthTokens }> {
    const user = await this.usersService.findByEmail(dto.email, true);

    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account disabled');
    }

    const tokens = await this.generateTokens(user);
    await this.usersService.setRefreshToken(user._id.toString(), tokens.refreshToken);

    return { user, tokens };
  }


  // ________________________________ END - LOGIN ______________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // __________________________________ OAUTH __________________________________


  /**
   * oauthLogin
   * 
   * Handles session creation for users authenticated via third-party providers.
   * 
   * @param {UserDocument} user The provider-authenticated user document
   * @returns {Promise<{ user: UserDocument; tokens: AuthTokens }>} User record and session tokens
   */
  async oauthLogin(user: UserDocument): Promise<{ user: UserDocument; tokens: AuthTokens }> {
    const tokens = await this.generateTokens(user);
    await this.usersService.setRefreshToken(user._id.toString(), tokens.refreshToken);

    return { user, tokens };
  }


  // ________________________________ END - OAUTH ______________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // _________________________________ REFRESH _________________________________


  /**
   * refresh
   * 
   * Generates a new pair of access and refresh tokens.
   * 
   * @param {UserDocument} user The user document from a valid refresh token session
   * @returns {Promise<AuthTokens>} New token set
   */
  async refresh(user: UserDocument): Promise<AuthTokens> {
    const tokens = await this.generateTokens(user);
    await this.usersService.setRefreshToken(user._id.toString(), tokens.refreshToken);

    return tokens;
  }


  // ________________________________ END - REFRESH ____________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // _________________________________ LOGOUT __________________________________


  /**
   * logout
   * 
   * Ends a user session by clearing their stored refresh token.
   * 
   * @param {string} userId The unique identifier of the user
   * @returns {Promise<void>}
   */
  async logout(userId: string): Promise<void> {
    await this.usersService.setRefreshToken(userId, null);
  }


  // ________________________________ END - LOGOUT _____________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // ___________________________ EMAIL VERIFICATION ____________________________


  /**
   * sendVerificationEmail
   * 
   * Generates a verification token and sends a verification link to the user's email.
   * 
   * @param {string} userId The user ID
   * @param {string} email The user's email address
   * @returns {Promise<void>}
   */
  async sendVerificationEmail(userId: string, email: string): Promise<void> {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    await this.usersService.setEmailVerificationToken(userId, tokenHash, expiry);

    const prefix = this.configService.get<string>('app.prefix');
    const version = this.configService.get<string>('app.version').replace('v', '');
    const appUrl = this.configService.get<string>('app.url');
    const verifyUrl = `${appUrl}/${prefix}/v${version}/auth/verify-email?token=${token}`;

    await this.mailService.sendEmailVerification(email, verifyUrl);
  }


  /**
   * verifyEmail
   * 
   * Validates the provided token and marks the corresponding user's email as verified.
   * 
   * @param {string} token The verification token from the URL
   * @returns {Promise<{ message: string }>} Success message
   * @throws {BadRequestException} If the token is invalid or expired
   */
  async verifyEmail(token: string): Promise<{ message: string }> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await this.usersService.findByEmailVerificationToken(tokenHash);

    if (!user) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    if (!user.emailVerificationExpiry || user.emailVerificationExpiry < new Date()) {
      throw new BadRequestException('Verification token has expired');
    }

    await this.usersService.markEmailVerified(user._id.toString());
    await this.usersService.clearEmailVerificationToken(user._id.toString());

    return { message: 'Email verified successfully' };
  }


  // ________________________ END - EMAIL VERIFICATION _________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // _____________________________ PASSWORD RESET ______________________________


  /**
   * forgotPassword
   * 
   * Generates a reset token and sends a password recovery link if the email exists.
   * 
   * @param {string} email The user's email address
   * @returns {Promise<{ message: string }>} Generic message to prevent user enumeration
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    const message = 'If this email exists, a reset link has been sent';
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      return { message };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1h

    await this.usersService.setPasswordResetToken(user._id.toString(), tokenHash, expiry);

    const clientUrl = this.configService.get<string>('app.clientUrl');
    const resetUrl = `${clientUrl}/reset-password?token=${token}`;

    await this.mailService.sendPasswordReset(user.email, resetUrl);

    return { message };
  }


  /**
   * resetPassword
   * 
   * Resets the user's password using a valid recovery token.
   * 
   * @param {string} token The reset token from the URL
   * @param {string} newPassword The new password to set
   * @returns {Promise<{ message: string }>} Success message
   * @throws {BadRequestException} If the token is invalid or expired
   */
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await this.usersService.findByPasswordResetToken(tokenHash);

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    if (!user.passwordResetExpiry || user.passwordResetExpiry < new Date()) {
      throw new BadRequestException('Reset token has expired');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.usersService.updatePassword(user._id.toString(), passwordHash);
    await this.usersService.clearPasswordResetToken(user._id.toString());
    await this.usersService.setRefreshToken(user._id.toString(), null);

    return { message: 'Password reset successfully' };
  }


  // __________________________ END - PASSWORD RESET ___________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // ______________________________ TOKEN HELPERS ______________________________


  /**
   * generateTokens
   * 
   * Generates a signed JWT access token and refresh token for the user.
   * 
   * @param {UserDocument} user The user for whom to generate tokens
   * @returns {Promise<AuthTokens>} The signed token pair
   */
  private async generateTokens(user: UserDocument): Promise<AuthTokens> {
    const payload: JwtPayload = {
      sub: user._id.toString(),
      email: user.email,
      roles: user.roles,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.accessSecret'),
        expiresIn: this.configService.get<string>('jwt.accessExpiresIn'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn'),
      }),
    ]);

    return { accessToken, refreshToken };
  }


  // ____________________________ END - TOKEN HELPERS __________________________
  // ___________________________________________________________________________
}


// ______________________________ END - AUTH SERVICE ___________________________
// _____________________________________________________________________________
