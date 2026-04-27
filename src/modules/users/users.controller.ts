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
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole, UserDocument } from './schemas/user.schema';





// _____________________________________________________________________________
// ______________________________ USERS CONTROLLER _____________________________


/**
 * UsersController
 * 
 * Controller responsible for handling user-related operations, including 
 * profile management for authenticated users and administrative user 
 * management for privileged roles.
 */
@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}


  /**
   * findAll
   * 
   * Retrieves a paginated list of all users. Accessible only by administrative roles.
   * 
   * @param {PaginationDto} pagination Pagination and filtering parameters
   * @returns {Promise<PaginatedUsers>} List of users and metadata
   */
  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all users (admin only)' })
  findAll(@Query() pagination: PaginationDto) {
    return this.usersService.findAll(pagination);
  }


  /**
   * getMe
   * 
   * Retrieves the profile of the currently authenticated user.
   * 
   * @param {UserDocument} user The current user document from the request
   * @returns {UserDocument} The user profile
   */
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  getMe(@CurrentUser() user: UserDocument) {
    return user;
  }


  /**
   * updateMe
   * 
   * Updates the profile information of the currently authenticated user.
   * 
   * @param {UserDocument} user The current user document from the request
   * @param {UpdateUserDto} dto The update data
   * @returns {Promise<UserDocument>} The updated user profile
   */
  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  updateMe(@CurrentUser() user: UserDocument, @Body() dto: UpdateUserDto) {
    return this.usersService.update(user._id.toString(), dto);
  }


  /**
   * findOne
   * 
   * Retrieves a specific user by their ID. Accessible only by administrators.
   * 
   * @param {string} id The unique identifier of the user
   * @returns {Promise<UserDocument>} The found user document
   */
  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get a user by ID (admin only)' })
  findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }


  /**
   * update
   * 
   * Updates a specific user's information by their ID. Accessible only by administrators.
   * 
   * @param {string} id The unique identifier of the user
   * @param {UpdateUserDto} dto The update data
   * @returns {Promise<UserDocument>} The updated user document
   */
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update a user (admin only)' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }


  /**
   * remove
   * 
   * Soft-deletes a user from the system. Accessible only by super-administrators.
   * 
   * @param {string} id The unique identifier of the user to remove
   * @returns {Promise<void>}
   */
  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a user (super_admin only)' })
  remove(@Param('id') id: string) {
    return this.usersService.softDelete(id);
  }
}


// ____________________________ END - USERS CONTROLLER _________________________
// _____________________________________________________________________________
