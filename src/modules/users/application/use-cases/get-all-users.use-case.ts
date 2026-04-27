import { Inject, NotFoundException }   from '@nestjs/common';
import { IUserRepository, USER_REPOSITORY } from '../../core/repositories/user.repository.interface';
import { UserEntity }                    from '../../core/entities/user.entity';
import { PaginationDto, PaginatedResult } from '../../../../common/dto/pagination.dto';


// _____________________________________________________________________________
// ___________________________ GET ALL USERS USE CASE __________________________


/**
 * GetAllUsersUseCase
 *
 * Application use case: retrieves a paginated list of active users.
 */
export class GetAllUsersUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  execute(pagination: PaginationDto): Promise<PaginatedResult<UserEntity>> {
    return this.userRepository.findAll(pagination);
  }
}


// _________________________ END - GET ALL USERS USE CASE ______________________
// _____________________________________________________________________________
