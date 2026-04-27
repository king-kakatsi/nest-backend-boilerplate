import { Inject, ConflictException, Logger } from '@nestjs/common';
import { JwtService }                         from '@nestjs/jwt';
import { ConfigService }                      from '@nestjs/config';
import * as bcrypt                            from 'bcryptjs';
import * as crypto                            from 'crypto';

import {
  IUserRepository,
  USER_REPOSITORY,
}                         from '../../../users/core/repositories/user.repository.interface';
import { UserEntity }     from '../../../users/core/entities/user.entity';
import { OAuthProvider }  from '../../../users/core/enums/oauth-provider.enum';
import { UserRole }       from '../../../users/core/enums/user-role.enum';
import { MailService }    from '../../../mail/application/mail.service';
import { RegisterDto }    from '../../interface-adapters/http/dtos/auth.dto';
import { AuthResult, AuthTokens } from '../../core/types/auth.types';


// _____________________________________________________________________________
// _____________________________ REGISTER USE CASE _____________________________


/**
 * RegisterUseCase
 *
 * Orchestrates new user creation: checks email uniqueness, hashes the password,
 * persists the user, generates JWT tokens, and triggers the verification email.
 */
export class RegisterUseCase {
  private readonly logger = new Logger(RegisterUseCase.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
  ) {}


  async execute(dto: RegisterDto): Promise<AuthResult> {
    const existing = await this.userRepository.findByEmail(dto.email);

    if (existing) throw new ConflictException('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.userRepository.create({
      firstName: dto.firstName,
      lastName:  dto.lastName,
      email:     dto.email,
      password:  passwordHash,
      provider:  OAuthProvider.LOCAL,
      roles:     [UserRole.USER],
    });

    const tokens = await this.generateTokens(user);
    await this.userRepository.setRefreshToken(user.id, await bcrypt.hash(tokens.refreshToken, 10));

    // Fire-and-forget verification email
    this.triggerVerificationEmail(user.id, user.email).catch((err: Error) => {
      this.logger.error(`Failed to send verification email: ${err.message}`);
    });

    return { user, tokens };
  }


  private async triggerVerificationEmail(userId: string, email: string): Promise<void> {
    const token     = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiry    = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    await this.userRepository.setEmailVerificationToken(userId, tokenHash, expiry);

    const prefix    = this.configService.get<string>('app.prefix');
    const version   = this.configService.get<string>('app.version').replace('v', '');
    const appUrl    = this.configService.get<string>('app.url');
    const verifyUrl = `${appUrl}/${prefix}/v${version}/auth/verify-email?token=${token}`;

    await this.mailService.sendEmailVerification(email, verifyUrl);
  }


  private async generateTokens(user: UserEntity): Promise<AuthTokens> {
    const payload = { sub: user.id, email: user.email, roles: user.roles };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret:    this.configService.get<string>('jwt.accessSecret'),
        expiresIn: this.configService.get<string>('jwt.accessExpiresIn'),
      }),
      this.jwtService.signAsync(payload, {
        secret:    this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn'),
      }),
    ]);

    return { accessToken, refreshToken };
  }
}


// __________________________ END - REGISTER USE CASE __________________________
// _____________________________________________________________________________
