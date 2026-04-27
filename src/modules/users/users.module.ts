import { Module }                   from '@nestjs/common';
import { MongooseModule }            from '@nestjs/mongoose';

// Infrastructure
import { UserMongooseSchema,  UserSchema }  from './infrastructure/persistence/mongoose/user.schema';
import { MongooseUserRepository }           from './infrastructure/persistence/mongoose/user.repository';

// Application — Use Cases
import { GetAllUsersUseCase }  from './application/use-cases/get-all-users.use-case';
import { GetUserByIdUseCase }  from './application/use-cases/get-user-by-id.use-case';
import { UpdateUserUseCase }   from './application/use-cases/update-user.use-case';
import { DeleteUserUseCase }   from './application/use-cases/delete-user.use-case';

// Interface Adapters
import { UsersController }    from './interface-adapters/http/users.controller';

// Core
import { USER_REPOSITORY }    from './core/repositories/user.repository.interface';


// _____________________________________________________________________________
// ________________________________ USERS MODULE _______________________________


/**
 * UsersModule
 *
 * Assembles the Clean Architecture layers for the Users domain:
 *  - Infrastructure: registers MongooseUserRepository under the USER_REPOSITORY token
 *  - Application:    provides all User use cases
 *  - Interface:      registers the HTTP controller
 *
 * Exports USER_REPOSITORY so the AuthModule can use IUserRepository directly.
 */
@Module({
  // ============== MODULE IMPORTS ==============
  imports: [
    MongooseModule.forFeature([
      { name: UserMongooseSchema.name, schema: UserSchema },
    ]),
  ],

  // ============== CONTROLLERS ==============
  controllers: [UsersController],

  // ============== PROVIDERS ==============
  providers: [
    // ---------- Repository binding (Infrastructure → Port) ----------
    {
      provide:  USER_REPOSITORY,
      useClass: MongooseUserRepository,
    },

    // ---------- Use Cases (Application) ----------
    GetAllUsersUseCase,
    GetUserByIdUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
  ],

  // ============== EXPORTS ==============
  // Export the repository token so Auth and other modules can use it via DI
  exports: [USER_REPOSITORY],
})
export class UsersModule {}


// ______________________________ END - USERS MODULE ___________________________
// _____________________________________________________________________________
