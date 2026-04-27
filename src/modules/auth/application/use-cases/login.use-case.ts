import { Inject, UnauthorizedException } from '@nestjs/common';
import { JwtService }                     from '@nestjs/jwt';
import { ConfigService }                  from '@nestjs/config';
import * as bcrypt                        from 'bcryptjs';

import {
  IUserRepository,
  USER_REPOSITORY,
}                        from '../../../users/core/repositories/user.repository.interface';
import { UserEntity }    from '../../../users/core/entities/user.entity';
import { LoginDto }      from '../../interface-adapters/http/dtos/auth.dto';
import { AuthResult, AuthTokens } from '../../core/types/auth.types';


// _____________________________________________________________________________
// _______________________________ LOGIN USE CASE _______________________________


/**
 * LoginUseCase
 *
 * Validates credentials and issues a fresh token pair on success.
 */
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}


  async execute(dto: LoginDto): Promise<AuthResult> {
    const userWithPwd = await this.userRepository.findByEmailWithPassword(dto.email);

    if (!userWithPwd || !userWithPwd.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(dto.password, userWithPwd.password);

    if (!isMatch) throw new UnauthorizedException('Invalid credentials');
    if (!userWithPwd.isActive) throw new UnauthorizedException('Account disabled');

    const tokens = await this.generateTokens(userWithPwd);
    await this.userRepository.setRefreshToken(
      userWithPwd.id,
      await bcrypt.hash(tokens.refreshToken, 10),
    );

    return { user: userWithPwd, tokens };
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


// ___________________________ END - LOGIN USE CASE ____________________________
// _____________________________________________________________________________
