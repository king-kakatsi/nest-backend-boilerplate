import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel }                   from '@nestjs/mongoose';
import { Model, Types }                  from 'mongoose';
import { UserMongooseSchema, UserDocument } from './user.schema';
import { UserMapper }                    from './user.mapper';
import {
  IUserRepository,
  CreateUserData,
  UpdateUserData,
}                                        from '../../../core/repositories/user.repository.interface';
import { UserEntity }                    from '../../../core/entities/user.entity';
import { OAuthProvider }                 from '../../../core/enums/oauth-provider.enum';
import { PaginationDto, PaginatedResult, paginate } from '../../../../../common/dto/pagination.dto';


// _____________________________________________________________________________
// _________________________ MONGOOSE USER REPOSITORY __________________________


/**
 * MongooseUserRepository
 *
 * Concrete infrastructure implementation of IUserRepository using Mongoose.
 * All Mongoose-specific code is isolated here — the rest of the app never
 * touches documents, schemas, or ObjectIds directly.
 */
@Injectable()
export class MongooseUserRepository implements IUserRepository {

  constructor(
    @InjectModel(UserMongooseSchema.name)
    private readonly userModel: Model<UserDocument>,
  ) {}


  // ___________________________________________________________________________
  // _________________________________ FINDERS _________________________________


  async findById(id: string): Promise<UserEntity | null> {
    if (!Types.ObjectId.isValid(id)) return null;

    const doc = await this.userModel.findById(id);

    return doc ? UserMapper.toDomain(doc) : null;
  }


  async findByEmail(email: string): Promise<UserEntity | null> {
    const doc = await this.userModel.findOne({ email: email.toLowerCase() });

    return doc ? UserMapper.toDomain(doc) : null;
  }


  async findByProvider(provider: OAuthProvider, providerId: string): Promise<UserEntity | null> {
    const doc = await this.userModel.findOne({ provider, providerId });

    return doc ? UserMapper.toDomain(doc) : null;
  }


  async findAll(pagination: PaginationDto): Promise<PaginatedResult<UserEntity>> {
    const query = this.userModel.find({ isActive: true });
    const result = await paginate<UserDocument>(this.userModel, query, pagination);

    return {
      ...result,
      data: result.data.map(UserMapper.toDomain),
    };
  }


  async findByEmailWithPassword(
    email: string,
  ): Promise<(UserEntity & { password: string; refreshTokenHash?: string }) | null> {
    const doc = await this.userModel
      .findOne({ email: email.toLowerCase() })
      .select('+password +refreshTokenHash');

    if (!doc) return null;

    return UserMapper.toDomainWithSecrets(doc) as UserEntity & { password: string };
  }


  async findByIdWithRefreshToken(
    id: string,
  ): Promise<(UserEntity & { refreshTokenHash?: string }) | null> {
    if (!Types.ObjectId.isValid(id)) return null;

    const doc = await this.userModel.findById(id).select('+refreshTokenHash');

    return doc ? UserMapper.toDomainWithSecrets(doc) : null;
  }


  async findByEmailVerificationToken(
    tokenHash: string,
  ): Promise<(UserEntity & { emailVerificationToken?: string }) | null> {
    const doc = await this.userModel
      .findOne({ emailVerificationToken: tokenHash })
      .select('+emailVerificationToken');

    return doc ? UserMapper.toDomainWithSecrets(doc) : null;
  }


  async findByPasswordResetToken(
    tokenHash: string,
  ): Promise<(UserEntity & { passwordResetToken?: string }) | null> {
    const doc = await this.userModel
      .findOne({ passwordResetToken: tokenHash })
      .select('+passwordResetToken');

    return doc ? UserMapper.toDomainWithSecrets(doc) : null;
  }


  // ______________________________ END - FINDERS ______________________________
  // ___________________________________________________________________________


  // ___________________________________________________________________________
  // ________________________________ MUTATIONS ________________________________


  async create(data: CreateUserData): Promise<UserEntity> {
    const doc = new this.userModel(data);
    const saved = await doc.save();

    return UserMapper.toDomain(saved);
  }


  async update(id: string, data: UpdateUserData): Promise<UserEntity> {
    const doc = await this.userModel.findByIdAndUpdate(id, { $set: data }, { new: true });

    if (!doc) throw new NotFoundException('User not found');

    return UserMapper.toDomain(doc);
  }


  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { password: passwordHash });
  }


  async softDelete(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { isActive: false });
  }


  async markEmailVerified(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { emailVerifiedAt: new Date() });
  }


  // ______________________________ END - MUTATIONS ____________________________
  // ___________________________________________________________________________


  // ___________________________________________________________________________
  // ______________________________ TOKEN STORAGE ______________________________


  async setRefreshToken(id: string, tokenHash: string | null): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { refreshTokenHash: tokenHash });
  }


  async setEmailVerificationToken(id: string, tokenHash: string, expiry: Date): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, {
      emailVerificationToken: tokenHash,
      emailVerificationExpiry: expiry,
    });
  }


  async clearEmailVerificationToken(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, {
      $unset: { emailVerificationToken: 1, emailVerificationExpiry: 1 },
    });
  }


  async setPasswordResetToken(id: string, tokenHash: string, expiry: Date): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, {
      passwordResetToken: tokenHash,
      passwordResetExpiry: expiry,
    });
  }


  async clearPasswordResetToken(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, {
      $unset: { passwordResetToken: 1, passwordResetExpiry: 1 },
    });
  }


  // ___________________________ END - TOKEN STORAGE ___________________________
  // ___________________________________________________________________________
}


// _____________________ END - MONGOOSE USER REPOSITORY ________________________
// _____________________________________________________________________________
