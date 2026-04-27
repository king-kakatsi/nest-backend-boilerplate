import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { IUserRepository, USER_REPOSITORY } from '../../users/core/repositories/user.repository.interface';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    private configService: ConfigService,
    @Inject(USER_REPOSITORY)
    private userRepository: IUserRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.refreshSecret'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: { sub: string }) {
    const refreshToken = req.body?.refreshToken;

    if (!refreshToken) throw new UnauthorizedException('Refresh token is required');

    const userWithToken = await this.userRepository.findByIdWithRefreshToken(payload.sub);

    if (!userWithToken || !userWithToken.refreshTokenHash || !userWithToken.isActive) {
      throw new UnauthorizedException('Invalid session');
    }

    const isTokenMath = await bcrypt.compare(refreshToken, userWithToken.refreshTokenHash);
    if (!isTokenMath) throw new UnauthorizedException('Invalid refresh token');

    return userWithToken;
  }
}
