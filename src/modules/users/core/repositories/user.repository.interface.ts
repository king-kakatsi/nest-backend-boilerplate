import { UserEntity }   from '../entities/user.entity';
import { UserRole }     from '../enums/user-role.enum';
import { OAuthProvider } from '../enums/oauth-provider.enum';
import { PaginatedResult, PaginationDto } from '../../../../common/dto/pagination.dto';


// _____________________________________________________________________________
// __________________________ USER REPOSITORY INTERFACE ________________________


/**
 * CreateUserData
 *
 * Data required to create a new user.
 */
export interface CreateUserData {
  firstName?: string;
  lastName?: string;
  email: string;
  password?: string;
  avatar?: string;
  roles?: UserRole[];
  provider?: OAuthProvider;
  providerId?: string;
}


/**
 * UpdateUserData
 *
 * Fields that can be updated on a user profile.
 */
export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  avatar?: string;
}


/**
 * IUserRepository
 *
 * Port (interface) for the user persistence layer.
 * The domain core depends only on this interface, never on Mongoose directly.
 * The concrete Mongoose implementation lives in the infrastructure layer.
 */
export interface IUserRepository {

  // ---------- Finders ----------
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findByProvider(provider: OAuthProvider, providerId: string): Promise<UserEntity | null>;
  findAll(pagination: PaginationDto): Promise<PaginatedResult<UserEntity>>;

  // ---------- Finders — credentials (raw, with secrets) ----------
  findByEmailWithPassword(email: string): Promise<(UserEntity & { password: string; refreshTokenHash?: string }) | null>;
  findByIdWithRefreshToken(id: string): Promise<(UserEntity & { refreshTokenHash?: string }) | null>;
  findByEmailVerificationToken(tokenHash: string): Promise<(UserEntity & { emailVerificationToken?: string }) | null>;
  findByPasswordResetToken(tokenHash: string): Promise<(UserEntity & { passwordResetToken?: string }) | null>;

  // ---------- Mutations ----------
  create(data: CreateUserData): Promise<UserEntity>;
  update(id: string, data: UpdateUserData): Promise<UserEntity>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
  softDelete(id: string): Promise<void>;
  markEmailVerified(id: string): Promise<void>;

  // ---------- Token management ----------
  setRefreshToken(id: string, tokenHash: string | null): Promise<void>;
  setEmailVerificationToken(id: string, tokenHash: string, expiry: Date): Promise<void>;
  clearEmailVerificationToken(id: string): Promise<void>;
  setPasswordResetToken(id: string, tokenHash: string, expiry: Date): Promise<void>;
  clearPasswordResetToken(id: string): Promise<void>;
}


/**
 * USER_REPOSITORY
 *
 * Injection token for the IUserRepository interface.
 * Used in NestJS providers to bind the interface to its concrete implementation.
 */
export const USER_REPOSITORY = Symbol('IUserRepository');


// ________________________ END - USER REPOSITORY INTERFACE ____________________
// _____________________________________________________________________________
