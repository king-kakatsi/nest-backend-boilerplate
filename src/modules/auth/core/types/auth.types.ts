import { UserEntity }  from '../../../users/core/entities/user.entity';


// _____________________________________________________________________________
// _____________________________ AUTH TOKEN TYPES _______________________________


/**
 * AuthTokens
 *
 * Represents the pair of tokens issued after a successful authentication event.
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}


/**
 * AuthResult
 *
 * Represents the full result of an authentication flow (register, login, OAuth).
 */
export interface AuthResult {
  user: UserEntity;
  tokens: AuthTokens;
}


// __________________________ END - AUTH TOKEN TYPES ___________________________
// _____________________________________________________________________________
