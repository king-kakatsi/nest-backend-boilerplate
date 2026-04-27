import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../modules/users/core/enums/user-role.enum';





// _____________________________________________________________________________
// _______________________________ ROLES DECORATOR _____________________________


export const ROLES_KEY = 'roles';


/**
 * Roles
 * 
 * Custom decorator used to specify the access levels required to invoke a 
 * controller handler. It is detected and enforced by the global RolesGuard.
 * 
 * @param {...UserRole[]} roles List of roles allowed to access the endpoint
 * 
 * @example
 * @Roles(UserRole.ADMIN)
 * deleteUser(@Param('id') id: string)
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);


// _____________________________ END - ROLES DECORATOR __________________________
// _____________________________________________________________________________
