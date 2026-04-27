import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-github2';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';
import { OAuthProvider, UserRole } from '../../users/schemas/user.schema';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      clientID: configService.get<string>('oauth.github.clientId'),
      clientSecret: configService.get<string>('oauth.github.clientSecret'),
      callbackURL: configService.get<string>('oauth.github.callbackUrl'),
      scope: ['user:email'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: (error: unknown, user?: unknown) => void,
  ): Promise<void> {
    const { id, username, emails, photos } = profile;
    const email = emails?.[0]?.value;

    let user = await this.usersService.findByProvider(OAuthProvider.GITHUB, id);

    if (!user && email) {
      user = await this.usersService.findByEmail(email);
    }

    if (!user) {
      user = await this.usersService.createFromOAuth({
        firstName: username,
        email,
        avatar: photos?.[0]?.value,
        provider: OAuthProvider.GITHUB,
        providerId: id,
        roles: [UserRole.USER],
        emailVerifiedAt: new Date(),
      });
    }

    done(null, user);
  }
}
