import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

import { GetAllUsersUseCase }  from '../../application/use-cases/get-all-users.use-case';
import { GetUserByIdUseCase }  from '../../application/use-cases/get-user-by-id.use-case';
import { UpdateUserUseCase }   from '../../application/use-cases/update-user.use-case';
import { DeleteUserUseCase }   from '../../application/use-cases/delete-user.use-case';
import { UpdateUserDto }       from '../http/dtos/update-user.dto';
import { PaginationDto }       from '../../../../common/dto/pagination.dto';
import { JwtAuthGuard }        from '../../../../common/guards/jwt-auth.guard';
import { RolesGuard }          from '../../../../common/guards/roles.guard';
import { Roles }               from '../../../../common/decorators/roles.decorator';
import { CurrentUser }         from '../../../../common/decorators/current-user.decorator';
import { UserRole }            from '../../core/enums/user-role.enum';
import { UserEntity }          from '../../core/entities/user.entity';


// _____________________________________________________________________________
// ______________________________ USERS CONTROLLER _____________________________


/**
 * UsersController
 *
 * Interface adapter: translates HTTP requests into Use Case calls and returns
 * results to the client. Delegates all business logic to application use cases.
 */
@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly getAllUsersUseCase:  GetAllUsersUseCase,
    private readonly getUserByIdUseCase: GetUserByIdUseCase,
    private readonly updateUserUseCase:  UpdateUserUseCase,
    private readonly deleteUserUseCase:  DeleteUserUseCase,
  ) {}


  /**
   * findAll
   *
   * Retrieves a paginated list of all users. Accessible only by administrative roles.
   */
  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all users (admin only)' })
  findAll(@Query() pagination: PaginationDto) {
    return this.getAllUsersUseCase.execute(pagination);
  }


  /**
   * getMe
   *
   * Retrieves the profile of the currently authenticated user.
   */
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  getMe(@CurrentUser() user: UserEntity) {
    return user;
  }


  /**
   * updateMe
   *
   * Updates the profile information of the currently authenticated user.
   */
  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  updateMe(@CurrentUser() user: UserEntity, @Body() dto: UpdateUserDto) {
    return this.updateUserUseCase.execute(user.id, dto);
  }


  /**
   * findOne
   *
   * Retrieves a specific user by their ID. Accessible only by administrators.
   */
  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get a user by ID (admin only)' })
  findOne(@Param('id') id: string) {
    return this.getUserByIdUseCase.execute(id);
  }


  /**
   * update
   *
   * Updates a specific user's information by their ID. Accessible only by administrators.
   */
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update a user (admin only)' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.updateUserUseCase.execute(id, dto);
  }


  /**
   * remove
   *
   * Soft-deletes a user from the system. Accessible only by super-administrators.
   */
  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a user (super_admin only)' })
  remove(@Param('id') id: string) {
    return this.deleteUserUseCase.execute(id);
  }
}


// ____________________________ END - USERS CONTROLLER _________________________
// _____________________________________________________________________________
