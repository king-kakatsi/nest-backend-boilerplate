import { Injectable, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-github2';
import { ConfigService } from '@nestjs/config';
import { IUserRepository, USER_REPOSITORY } from '../../users/core/repositories/user.repository.interface';
import { OAuthProvider } from '../../users/core/enums/oauth-provider.enum';
import { UserRole } from '../../users/core/enums/user-role.enum';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(
    private configService: ConfigService,
    @Inject(USER_REPOSITORY)
    private userRepository: IUserRepository,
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

    let user = await this.userRepository.findByProvider(OAuthProvider.GITHUB, id);

    if (!user && email) {
      user = await this.userRepository.findByEmail(email);
    }

    if (!user) {
      user = await this.userRepository.create({
        firstName: username,
        email,
        avatar: photos?.[0]?.value,
        provider: OAuthProvider.GITHUB,
        providerId: id,
        roles: [UserRole.USER],
      });
      // OAuth users are considered email-verified immediately
      await this.userRepository.markEmailVerified(user.id);
    }

    done(null, user);
  }
}
