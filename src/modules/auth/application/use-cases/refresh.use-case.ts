import { Inject } from '@nestjs/common';
import { JwtService }      from '@nestjs/jwt';
import { ConfigService }   from '@nestjs/config';
import * as bcrypt         from 'bcryptjs';

import {
  IUserRepository,
  USER_REPOSITORY,
}                     from '../../../users/core/repositories/user.repository.interface';
import { UserEntity } from '../../../users/core/entities/user.entity';
import { AuthTokens } from '../../core/types/auth.types';


// _____________________________________________________________________________
// ______________________________ REFRESH USE CASE _____________________________


/**
 * RefreshUseCase
 *
 * Rotates the token pair for a currently authenticated user identified by their
 * validated refresh token.
 */
export class RefreshUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}


  async execute(user: UserEntity): Promise<AuthTokens> {
    const tokens = await this.generateTokens(user);

    await this.userRepository.setRefreshToken(user.id, await bcrypt.hash(tokens.refreshToken, 10));

    return tokens;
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


// ___________________________ END - REFRESH USE CASE __________________________
// _____________________________________________________________________________
