import { Inject, NotFoundException }   from '@nestjs/common';
import { IUserRepository, USER_REPOSITORY } from '../../core/repositories/user.repository.interface';
import { UserEntity }                    from '../../core/entities/user.entity';


// _____________________________________________________________________________
// ___________________________ GET USER BY ID USE CASE _________________________


/**
 * GetUserByIdUseCase
 *
 * Application use case: retrieves a single user by their ID.
 */
export class GetUserByIdUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findById(id);

    if (!user) throw new NotFoundException('User not found');

    return user;
  }
}


// _______________________ END - GET USER BY ID USE CASE _______________________
// _____________________________________________________________________________
