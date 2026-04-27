import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';
import { OAuthProvider, UserRole } from '../../users/schemas/user.schema';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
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

    let user = await this.usersService.findByProvider(OAuthProvider.GOOGLE, id);

    if (!user && email) {
      user = await this.usersService.findByEmail(email);
    }

    if (!user) {
      user = await this.usersService.createFromOAuth({
        firstName: name?.givenName,
        lastName: name?.familyName,
        email,
        avatar: photos?.[0]?.value,
        provider: OAuthProvider.GOOGLE,
        providerId: id,
        roles: [UserRole.USER],
        emailVerifiedAt: new Date(),
      });
    }

    done(null, user);
  }
}
