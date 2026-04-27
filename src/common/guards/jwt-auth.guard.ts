import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';





// _____________________________________________________________________________
// _______________________________ JWT AUTH GUARD ______________________________


/**
 * JwtAuthGuard
 * 
 * Global authentication guard that enforces JWT-based access control.
 * 
 * This guard extends the standard Passport 'jwt' strategy. It is designed 
 * to handle application-wide authentication by default, while allowing individual 
 * controllers or handlers to opt-out using the `@Public()` decorator. It uses 
 * the Reflector to determine the persistence of public access metadata.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }


  /**
   * canActivate
   * 
   * Orchestrates the activation logic. Checks for the `@Public()` metadata before 
   * falling back to the standard JWT validation logic.
   * 
   * @param {ExecutionContext} context The execution context of the incoming request
   * @returns {boolean | Promise<boolean> | Observable<boolean>} Admission result
   */
  canActivate(context: ExecutionContext) {
    // ---------- Metadata Check ----------
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // ---------- JWT Validation ----------
    return super.canActivate(context);
  }
}


// _____________________________ END - JWT AUTH GUARD __________________________
// _____________________________________________________________________________
