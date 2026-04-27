import { Inject } from '@nestjs/common';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../users/core/repositories/user.repository.interface';


// _____________________________________________________________________________
// ______________________________ LOGOUT USE CASE ______________________________


/**
 * LogoutUseCase
 *
 * Clears the stored refresh token hash, invalidating the user's current session.
 */
export class LogoutUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string): Promise<void> {
    await this.userRepository.setRefreshToken(userId, null);
  }
}


// __________________________ END - LOGOUT USE CASE ____________________________
// _____________________________________________________________________________
