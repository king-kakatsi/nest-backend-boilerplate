import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types }             from 'mongoose';
import { ApiProperty }                 from '@nestjs/swagger';
import { UserRole }                    from '../../../core/enums/user-role.enum';
import { OAuthProvider }               from '../../../core/enums/oauth-provider.enum';


// _____________________________________________________________________________
// ________________________________ USER TYPES _________________________________


export type UserDocument = UserMongooseSchema & Document;


// ______________________________ END - USER TYPES _____________________________
// _____________________________________________________________________________


// _____________________________________________________________________________
// ________________________________ USER SCHEMA ________________________________


/**
 * UserMongooseSchema
 *
 * Mongoose schema definition for the User entity.
 * Stores profile information, credentials, roles, and provider-specific data.
 * Lives exclusively in the Infrastructure layer — not used in domain or use cases.
 */
@Schema({ timestamps: true, versionKey: false })
export class UserMongooseSchema {
  _id: Types.ObjectId;

  @ApiProperty({ example: 'John' })
  @Prop({ trim: true })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @Prop({ trim: true })
  lastName: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @Prop({ unique: true, lowercase: true, trim: true, sparse: true })
  email: string;

  @Prop({ select: false })
  password?: string;

  @ApiProperty({ example: 'https://...' })
  @Prop()
  avatar?: string;

  @ApiProperty({ enum: UserRole, default: UserRole.USER })
  @Prop({ type: [String], enum: UserRole, default: [UserRole.USER] })
  roles: UserRole[];

  @ApiProperty({ enum: OAuthProvider })
  @Prop({ enum: OAuthProvider, default: OAuthProvider.LOCAL })
  provider: OAuthProvider;

  @Prop()
  providerId?: string;

  @Prop({ select: false })
  refreshTokenHash?: string;

  @ApiProperty({ default: true })
  @Prop({ default: true })
  isActive: boolean;

  @ApiProperty()
  @Prop()
  emailVerifiedAt?: Date;

  @Prop({ select: false })
  emailVerificationToken?: string;

  @Prop()
  emailVerificationExpiry?: Date;

  @Prop({ select: false })
  passwordResetToken?: string;

  @Prop()
  passwordResetExpiry?: Date;

  createdAt: Date;
  updatedAt: Date;
}


// ______________________________ END - USER SCHEMA ____________________________
// _____________________________________________________________________________


// _____________________________________________________________________________
// ______________________________ SCHEMA CONFIG ________________________________


export const UserSchema = SchemaFactory.createForClass(UserMongooseSchema);


/**
 * fullName Virtual
 *
 * Returns the concatenated first and last name.
 */
UserSchema.virtual('fullName').get(function (this: UserDocument) {
  return `${this.firstName} ${this.lastName}`.trim();
});


// ============== INDEXES ==============
// Optimize provider-based lookups
UserSchema.index({ provider: 1, providerId: 1 });

// Optimize verification token lookups (sparse for performance)
UserSchema.index({ emailVerificationToken: 1 }, { sparse: true });

// Optimize password reset token lookups (sparse for performance)
UserSchema.index({ passwordResetToken: 1 }, { sparse: true });
// ============== END - INDEXES ==============


// ____________________________ END - SCHEMA CONFIG ____________________________
// _____________________________________________________________________________
