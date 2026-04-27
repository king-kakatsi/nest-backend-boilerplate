import { Inject } from '@nestjs/common';
import { JwtService }      from '@nestjs/jwt';
import { ConfigService }   from '@nestjs/config';
import * as bcrypt from 'bcryptjs';

import {
  IUserRepository,
  USER_REPOSITORY,
}                     from '../../../users/core/repositories/user.repository.interface';
import { UserEntity } from '../../../users/core/entities/user.entity';
import { AuthResult, AuthTokens } from '../../core/types/auth.types';


// _____________________________________________________________________________
// _____________________________ OAUTH LOGIN USE CASE __________________________


/**
 * OAuthLoginUseCase
 *
 * Handles session creation for users who have just successfully authenticated
 * via a third-party OAuth provider (Google, GitHub).
 */
export class OAuthLoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}


  async execute(user: UserEntity): Promise<AuthResult> {
    const tokens = await this.generateTokens(user);

    // Hash the refresh token before storing it in the database for security
    const refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.userRepository.setRefreshToken(user.id, refreshTokenHash);

    return { user, tokens };
  }


  private async generateTokens(user: UserEntity): Promise<AuthTokens> {
    const payload = { 
      sub: user.id, 
      email: user.email, 
      roles: user.roles 
    };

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


// __________________________ END - OAUTH LOGIN USE CASE _______________________
// _____________________________________________________________________________
