import { Injectable, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { IUserRepository, USER_REPOSITORY } from '../../users/core/repositories/user.repository.interface';
import { OAuthProvider } from '../../users/core/enums/oauth-provider.enum';
import { UserRole } from '../../users/core/enums/user-role.enum';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private configService: ConfigService,
    @Inject(USER_REPOSITORY)
    private userRepository: IUserRepository,
  ) {
    super({
      clientID: configService.get<string>('oauth.google.clientId'),
      clientSecret: configService.get<string>('oauth.google.clientSecret'),
      callbackURL: configService.get<string>('oauth.google.callbackUrl'),
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ) {
    const { id, name, emails, photos } = profile;
    const email = emails[0]?.value;

    let user = await this.userRepository.findByProvider(OAuthProvider.GOOGLE, id);

    if (!user && email) {
      user = await this.userRepository.findByEmail(email);
    }

    if (!user) {
      user = await this.userRepository.create({
        firstName: name?.givenName,
        lastName: name?.familyName,
        email,
        avatar: photos?.[0]?.value,
        provider: OAuthProvider.GOOGLE,
        providerId: id,
        roles: [UserRole.USER],
      });
      // OAuth users are considered email-verified immediately
      await this.userRepository.markEmailVerified(user.id);
    }

    done(null, user);
  }
}
