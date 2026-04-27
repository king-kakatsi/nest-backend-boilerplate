import { Inject, NotFoundException } from '@nestjs/common';
import { IUserRepository, USER_REPOSITORY } from '../../core/repositories/user.repository.interface';


// _____________________________________________________________________________
// ___________________________ DELETE USER USE CASE ____________________________


/**
 * DeleteUserUseCase
 *
 * Application use case: soft-deletes a user by marking them as inactive.
 */
export class DeleteUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const existing = await this.userRepository.findById(id);

    if (!existing) throw new NotFoundException('User not found');

    return this.userRepository.softDelete(id);
  }
}


// _________________________ END - DELETE USER USE CASE ________________________
// _____________________________________________________________________________
