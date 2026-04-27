import { UserRole }     from '../enums/user-role.enum';
import { OAuthProvider } from '../enums/oauth-provider.enum';


// _____________________________________________________________________________
// ________________________________ USER ENTITY ________________________________


/**
 * UserEntity
 *
 * Pure domain entity representing a User.
 * No Mongoose decorators, no NestJS decorators — framework-agnostic.
 * This is the canonical representation of a user inside the application core.
 */
export class UserEntity {
  constructor(
    public readonly id: string,
    public firstName: string,
    public lastName: string,
    public email: string,
    public roles: UserRole[],
    public provider: OAuthProvider,
    public isActive: boolean,
    public createdAt: Date,
    public updatedAt: Date,
    public avatar?: string,
    public providerId?: string,
    public emailVerifiedAt?: Date,
    public emailVerificationExpiry?: Date,
    public passwordResetExpiry?: Date,
  ) {}


  // ___________________________________________________________________________
  // _________________________________ GETTERS _________________________________


  /**
   * fullName
   *
   * Returns the concatenated full name of the user.
   */
  get fullName(): string {
    return `${this.firstName ?? ''} ${this.lastName ?? ''}`.trim();
  }


  /**
   * isEmailVerified
   *
   * Returns whether the user's email address has been verified.
   */
  get isEmailVerified(): boolean {
    return this.emailVerifiedAt !== undefined && this.emailVerifiedAt !== null;
  }


  // ______________________________ END - GETTERS ______________________________
  // ___________________________________________________________________________
}


// ______________________________ END - USER ENTITY ____________________________
// _____________________________________________________________________________
