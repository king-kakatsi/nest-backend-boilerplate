import { UserEntity }          from '../../../core/entities/user.entity';
import { UserDocument, UserMongooseSchema } from './user.schema';


// _____________________________________________________________________________
// ________________________________ USER MAPPER ________________________________


/**
 * UserMapper
 *
 * Translates between the Mongoose document (infrastructure) and the pure
 * domain UserEntity. This is the only place where infrastructure types cross
 * into domain types. Must never be used outside the Infrastructure layer.
 */
export class UserMapper {

  /**
   * toDomain
   *
   * Converts a Mongoose UserDocument into a pure domain UserEntity.
   */
  static toDomain(doc: UserDocument): UserEntity {
    return new UserEntity(
      doc._id.toString(),
      doc.firstName,
      doc.lastName,
      doc.email,
      doc.roles,
      doc.provider,
      doc.isActive,
      doc.createdAt,
      doc.updatedAt,
      doc.avatar,
      doc.providerId,
      doc.emailVerifiedAt,
      doc.emailVerificationExpiry,
      doc.passwordResetExpiry,
    );
  }


  /**
   * toDomainWithSecrets
   *
   * Converts a Mongoose document that may include secret fields (password,
   * refreshTokenHash, tokens) selected via .select('+field').
   * Returns a domain entity extended with the raw secret strings for use
   * exclusively within Auth use cases.
   */
  static toDomainWithSecrets(
    doc: UserDocument & {
      password?: string;
      refreshTokenHash?: string;
      emailVerificationToken?: string;
      passwordResetToken?: string;
    },
  ): UserEntity & {
    password?: string;
    refreshTokenHash?: string;
    emailVerificationToken?: string;
    passwordResetToken?: string;
  } {
    const entity = UserMapper.toDomain(doc);

    return Object.assign(entity, {
      password:                doc.password,
      refreshTokenHash:        doc.refreshTokenHash,
      emailVerificationToken:  doc.emailVerificationToken,
      passwordResetToken:      doc.passwordResetToken,
    });
  }
}


// ______________________________ END - USER MAPPER ____________________________
// _____________________________________________________________________________
