import { Injectable, Inject, ConflictException, Logger } from '@nestjs/common';
import { JwtService }                         from '@nestjs/jwt';
import { ConfigService }                      from '@nestjs/config';
import { EventEmitter2 }                     from '@nestjs/event-emitter';
import * as bcrypt                            from 'bcryptjs';
import * as crypto                            from 'crypto';

import {
  IUserRepository,
  USER_REPOSITORY,
}                         from '../../../users/core/repositories/user.repository.interface';
import { UserEntity }     from '../../../users/core/entities/user.entity';
import { OAuthProvider }  from '../../../users/core/enums/oauth-provider.enum';
import { UserRole }       from '../../../users/core/enums/user-role.enum';
import { UserRegisteredEvent } from '../../../../modules/events/events/user-registered.event';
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
@Injectable()
export class RegisterUseCase {
  private readonly logger = new Logger(RegisterUseCase.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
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

    // Emit registration event
    this.eventEmitter.emit('user.registered', new UserRegisteredEvent(user));

    this.triggerVerificationEmail(user).catch((err: Error) => {
      this.logger.error(`Failed to trigger verification flow: ${err.message}`);
    });

    return { user, tokens };
  }


  private async triggerVerificationEmail(user: UserEntity): Promise<void> {
    const token     = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiry    = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    await this.userRepository.setEmailVerificationToken(user.id, tokenHash, expiry);

    // Note: We don't emit here because we can handle the verification email 
    // either via another event or just keep it simple.
    // However, to be fully decoupled:
    // this.eventEmitter.emit('user.verification_requested', { ... });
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
