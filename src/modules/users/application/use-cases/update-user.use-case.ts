import { Inject, NotFoundException } from '@nestjs/common';
import { IUserRepository, USER_REPOSITORY, UpdateUserData } from '../../core/repositories/user.repository.interface';
import { UserEntity } from '../../core/entities/user.entity';


// _____________________________________________________________________________
// ____________________________ UPDATE USER USE CASE ___________________________


/**
 * UpdateUserUseCase
 *
 * Application use case: updates a user's profile information.
 */
export class UpdateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(id: string, data: UpdateUserData): Promise<UserEntity> {
    const existing = await this.userRepository.findById(id);

    if (!existing) throw new NotFoundException('User not found');

    return this.userRepository.update(id, data);
  }
}


// __________________________ END - UPDATE USER USE CASE _______________________
// _____________________________________________________________________________
