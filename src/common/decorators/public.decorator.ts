import { SetMetadata } from '@nestjs/common';





// _____________________________________________________________________________
// ______________________________ PUBLIC DECORATOR _____________________________


export const IS_PUBLIC_KEY = 'isPublic';


/**
 * Public
 * 
 * Custom decorator that marks a controller handler or an entire class as 
 * accessible without authentication. It is detected by the global JwtAuthGuard.
 * 
 * @example
 * @Public()
 * register(@Body() dto: RegisterDto)
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);


// ____________________________ END - PUBLIC DECORATOR _________________________
// _____________________________________________________________________________
