declare module 'passport-github2' {
  import { Strategy as PassportStrategy } from 'passport';

  interface StrategyOptions {
    clientID: string;
    clientSecret: string;
    callbackURL: string;
    scope?: string[];
  }

  export interface Profile {
    id: string;
    username?: string;
    displayName?: string;
    emails?: Array<{ value: string; primary?: boolean; verified?: boolean }>;
    photos?: Array<{ value: string }>;
  }

  export class Strategy extends PassportStrategy {
    constructor(
      options: StrategyOptions,
      verify: (
        accessToken: string,
        refreshToken: string,
        profile: Profile,
        done: (error: unknown, user?: unknown) => void,
      ) => void,
    );

    name: string;
  }
}
