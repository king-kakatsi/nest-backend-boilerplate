import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, OAuthProvider } from './schemas/user.schema';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto, PaginatedResult, paginate } from '../../common/dto/pagination.dto';





// _____________________________________________________________________________
// _______________________________ USERS SERVICE _______________________________


/**
 * UsersService
 * 
 * Service responsible for managing user database operations, including 
 * CRUD, authentication provider management, token rotation, and account 
 * lifecycle events.
 */
@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}





  // ___________________________________________________________________________
  // _________________________________ FINDERS _________________________________


  /**
   * findById
   * 
   * Retrieves a single user document by its unique MongoDB identifier.
   * 
   * @param {string} id The user ID to find
   * @returns {Promise<UserDocument>} The found user document
   * @throws {NotFoundException} If the ID is invalid or the user is not found
   */
  async findById(id: string): Promise<UserDocument> {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('User not found');

    const user = await this.userModel.findById(id);

    if (!user) throw new NotFoundException('User not found');

    return user;
  }


  /**
   * findByEmail
   * 
   * Finds a user by their email address. Optionally includes the password hash.
   * 
   * @param {string} email The email address to search for
   * @param {boolean} withPassword Whether to include secret fields like password
   * @returns {Promise<UserDocument | null>} The user document or null if not found
   */
  async findByEmail(email: string, withPassword = false): Promise<UserDocument | null> {
    const query = this.userModel.findOne({ email: email.toLowerCase() });

    if (withPassword) query.select('+password +refreshTokenHash');

    return query.exec();
  }


  /**
   * findByProvider
   * 
   * Finds a user based on their third-party OAuth provider and provider ID.
   * 
   * @param {OAuthProvider} provider The OAuth provider (google, github)
   * @param {string} providerId The unique ID from the provider
   * @returns {Promise<UserDocument | null>} The user document or null if not found
   */
  async findByProvider(provider: OAuthProvider, providerId: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ provider, providerId });
  }


  /**
   * findAll
   * 
   * Retrieves a paginated list of all active users.
   * 
   * @param {PaginationDto} pagination Pagination parameters
   * @returns {Promise<PaginatedResult<User>>} The paginated result set
   */
  async findAll(pagination: PaginationDto): Promise<PaginatedResult<User>> {
    const query = this.userModel.find({ isActive: true });

    return paginate(this.userModel, query, pagination);
  }


  // ______________________________ END - FINDERS ______________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // ________________________________ MUTATIONS ________________________________


  /**
   * create
   * 
   * Creates a new user record in the database. Checks for email conflicts first.
   * 
   * @param {Partial<User>} data The user information to create
   * @returns {Promise<UserDocument>} The created user document
   * @throws {ConflictException} If the email is already in use
   */
  async create(data: Partial<User>): Promise<UserDocument> {
    const existing = await this.findByEmail(data.email);

    if (existing) throw new ConflictException('Email already in use');

    const user = new this.userModel(data);

    return user.save();
  }


  /**
   * createFromOAuth
   * 
   * Creates a new user record specifically for OAuth-based registrations.
   * 
   * @param {Partial<User>} data The user information from the OAuth provider
   * @returns {Promise<UserDocument>} The created user document
   */
  async createFromOAuth(data: Partial<User>): Promise<UserDocument> {
    const user = new this.userModel(data);

    return user.save();
  }


  /**
   * update
   * 
   * Updates an existing user's information by their ID.
   * 
   * @param {string} id The user ID to update
   * @param {UpdateUserDto} dto The update information
   * @returns {Promise<UserDocument>} The updated user document
   * @throws {NotFoundException} If the user is not found
   */
  async update(id: string, dto: UpdateUserDto): Promise<UserDocument> {
    const user = await this.userModel.findByIdAndUpdate(id, { $set: dto }, { new: true });

    if (!user) throw new NotFoundException('User not found');

    return user;
  }


  /**
   * updatePassword
   * 
   * Updates a user's hashed password.
   * 
   * @param {string} userId The user ID
   * @param {string} passwordHash The pre-calculated hash
   * @returns {Promise<void>}
   */
  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { password: passwordHash });
  }


  /**
   * softDelete
   * 
   * Marks a user as inactive instead of removing them from the database.
   * 
   * @param {string} id The user ID to deactivate
   * @returns {Promise<void>}
   */
  async softDelete(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { isActive: false });
  }


  /**
   * markEmailVerified
   * 
   * Updates the email verification timestamp for a user.
   * 
   * @param {string} id The user ID
   * @returns {Promise<void>}
   */
  async markEmailVerified(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { emailVerifiedAt: new Date() });
  }


  // _____________________________ END - MUTATIONS _____________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // ______________________________ REFRESH TOKEN ______________________________


  /**
   * setRefreshToken
   * 
   * Hashes and stores a refresh token for the user, or clears it if null.
   * 
   * @param {string} userId The user ID
   * @param {string | null} token The plain text refresh token or null to clear
   * @returns {Promise<void>}
   */
  async setRefreshToken(userId: string, token: string | null): Promise<void> {
    const hash = token ? await bcrypt.hash(token, 10) : null;

    await this.userModel.findByIdAndUpdate(userId, { refreshTokenHash: hash });
  }


  /**
   * validateRefreshToken
   * 
   * Compares a plain text token with the hashed version stored in the database.
   * 
   * @param {string} userId The user ID
   * @param {string} token The plain text token to validate
   * @returns {Promise<boolean>} True if the token is valid
   */
  async validateRefreshToken(userId: string, token: string): Promise<boolean> {
    const user = await this.userModel.findById(userId).select('+refreshTokenHash');

    if (!user?.refreshTokenHash) return false;

    return bcrypt.compare(token, user.refreshTokenHash);
  }


  // ____________________________ END - REFRESH TOKEN __________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // ___________________________ EMAIL VERIFICATION ____________________________


  /**
   * setEmailVerificationToken
   * 
   * Sets the email verification token and its expiry for a user.
   * 
   * @param {string} userId The user ID
   * @param {string} tokenHash The hashed verification token
   * @param {Date} expiry The expiration timestamp
   * @returns {Promise<void>}
   */
  async setEmailVerificationToken(userId: string, tokenHash: string, expiry: Date): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      emailVerificationToken: tokenHash,
      emailVerificationExpiry: expiry,
    });
  }


  /**
   * findByEmailVerificationToken
   * 
   * Finds a user by their active email verification token hash.
   * 
   * @param {string} tokenHash The token hash to search for
   * @returns {Promise<UserDocument | null>} The found user or null
   */
  async findByEmailVerificationToken(tokenHash: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ emailVerificationToken: tokenHash })
      .select('+emailVerificationToken');
  }


  /**
   * clearEmailVerificationToken
   * 
   * Removes verification token fields from the user document.
   * 
   * @param {string} userId The user ID
   * @returns {Promise<void>}
   */
  async clearEmailVerificationToken(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      $unset: { emailVerificationToken: 1, emailVerificationExpiry: 1 },
    });
  }


  // ________________________ END - EMAIL VERIFICATION _________________________
  // ___________________________________________________________________________





  // ___________________________________________________________________________
  // _____________________________ PASSWORD RESET ______________________________


  /**
   * setPasswordResetToken
   * 
   * Sets the password reset token and its expiry for a user.
   * 
   * @param {string} userId The user ID
   * @param {string} tokenHash The hashed reset token
   * @param {Date} expiry The expiration timestamp
   * @returns {Promise<void>}
   */
  async setPasswordResetToken(userId: string, tokenHash: string, expiry: Date): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      passwordResetToken: tokenHash,
      passwordResetExpiry: expiry,
    });
  }


  /**
   * findByPasswordResetToken
   * 
   * Finds a user by their active password reset token hash.
   * 
   * @param {string} tokenHash The token hash to search for
   * @returns {Promise<UserDocument | null>} The found user or null
   */
  async findByPasswordResetToken(tokenHash: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ passwordResetToken: tokenHash }).select('+passwordResetToken');
  }


  /**
   * clearPasswordResetToken
   * 
   * Removes password reset token fields from the user document.
   * 
   * @param {string} userId The user ID
   * @returns {Promise<void>}
   */
  async clearPasswordResetToken(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      $unset: { passwordResetToken: 1, passwordResetExpiry: 1 },
    });
  }
}
