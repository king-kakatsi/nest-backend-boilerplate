import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '../../modules/users/core/enums/user-role.enum';





// _____________________________________________________________________________
// ________________________________ ROLES GUARD ________________________________


/**
 * RolesGuard
 * 
 * Guard responsible for Role-Based Access Control (RBAC).
 * 
 * It extracts the required roles from the `@Roles()` decorator metadata using 
 * the Reflector. It then checks the currently authenticated user's roles 
 * against the required roles. If the user does not have at least one of the 
 * necessary roles, access is denied with a Forbidden (403) exception.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}


  /**
   * canActivate
   * 
   * Validates the role requirements for the current request handler or class.
   * 
   * @param {ExecutionContext} context The execution context of the incoming request
   * @returns {boolean} True if access is granted
   * @throws {ForbiddenException} If the user lacks the required roles
   */
  canActivate(context: ExecutionContext): boolean {
    // ---------- Metadata Extraction ----------
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // ---------- Role Verification ----------
    const { user } = context.switchToHttp().getRequest();
    const hasRole = requiredRoles.some((role) => user?.roles?.includes(role));

    if (!hasRole) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}


// ______________________________ END - ROLES GUARD _____________________________
// _____________________________________________________________________________
